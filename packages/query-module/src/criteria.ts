import { QueryRunnerInvalidCriteriaException } from './exceptions'
import {
  QueryCriteriaFilter,
  QueryCriteriaInterface,
  QueryCriteriaOrderBy,
  QueryCriteriaSkip,
  QueryCriteriaTake,
  QueryFilter,
  QueryFilterOperator,
  QueryResultData,
  QuerySpecification,
} from './interfaces'

const FILTER_OPERATORS = {
  in: true,
  contains: true,
  not_contains: true,
  eq: true,
  ne: true,
  gt: true,
  gte: true,
  lt: true,
  lte: true,
} as const satisfies Record<QueryFilterOperator, true>

const HAVING_PREFIX = /^having:/

export class QueryCriteria<
  Data extends QueryResultData,
> implements QueryCriteriaInterface<Data> {
  private attr: {
    filter: QueryCriteriaFilter<Data> | QueryCriteriaFilter<Data>[]
    orderBy: QueryCriteriaOrderBy<Data>
    take: QueryCriteriaTake
    skip: QueryCriteriaSkip
  }

  constructor(
    private mapping: QuerySpecification<Data, any>['rules'],
    private input: Partial<{
      filter: QueryFilter<Data> | QueryFilter<Data>[]
      orderBy: QueryCriteriaOrderBy<Data>
      take: QueryCriteriaTake
      skip: QueryCriteriaSkip
    }>,
    private options: { allowUnmappedKeys?: boolean } = {},
  ) {
    this.attr = this.remap({
      filter: input.filter ?? {},
      orderBy: input.orderBy,
      take: input.take,
      skip: input.skip,
    })
  }

  get filter() {
    return this.attr.filter
  }

  get orderBy() {
    return this.attr.orderBy
  }

  get take() {
    return this.attr.take
  }

  get skip() {
    return this.attr.skip
  }

  private remap<P extends typeof this.attr>(input: P): P {
    const attr = {
      filter: ((filter) => {
        const wasArray = Array.isArray(filter)
        if (wasArray) this.assertNoNamedProperty(filter)
        const filters = Array.isArray(filter) ? filter : [filter]
        const results = []
        for (const f of filters) {
          if (!f || !Object.keys(f).length) continue
          const entries = new Map<string, unknown>()
          for (const prev in f) {
            if (!Object.prototype.hasOwnProperty.call(f, prev)) continue
            const value: unknown = f[prev]

            // Skip undefined and null values
            if (value === undefined || value === null) continue

            this.assertMappedKey(prev)

            // Safe property access with type guard to handle runtime dynamic lookups
            const mappingValue = Object.prototype.hasOwnProperty.call(
              this.mapping,
              prev,
            )
              ? this.mapping[prev as keyof typeof this.mapping]
              : undefined

            const mapsToHaving =
              HAVING_PREFIX.test(prev) ||
              (typeof mappingValue === 'string' &&
                HAVING_PREFIX.test(mappingValue))

            // Static string mapping (rename)
            const column = (() => {
              if (typeof mappingValue === 'string')
                return mappingValue.replace(HAVING_PREFIX, '')
              if (mappingValue?.column) return mappingValue.column
              return null
            })()
            const filter =
              typeof mappingValue === 'object' && mappingValue !== null
                ? mappingValue.filter
                : undefined
            const rename = (() => {
              if (typeof column !== 'string') return prev
              return mapsToHaving ? `having:${column}` : column
            })()

            this.assertFilterValue(prev, value, Boolean(filter))

            if (!entries.has(rename)) {
              entries.set(rename, { column, value, filter })
              continue
            }
            entries.set(this.numberedKey(entries, rename), {
              column: column ?? rename.replace(HAVING_PREFIX, ''),
              value,
              filter,
            })
          }
          const ret = Object.fromEntries(entries)
          // Only push non-empty filter objects
          if (Object.keys(ret).length > 0) {
            results.push(ret)
          }
        }
        // Return in the same format as input: preserve original structure
        // For empty filter, always return {} (single object)
        if (results.length === 0) {
          return {} as QueryCriteriaFilter<Data>
        }
        return wasArray
          ? (results as QueryCriteriaFilter<Data>[])
          : (results[0] ?? ({} as QueryCriteriaFilter<Data>))
      })(input.filter),
      orderBy: ((orderBy) => {
        if (!orderBy) return orderBy

        const orders = Array.isArray(orderBy) ? orderBy : [orderBy]
        const mappedOrders = []

        for (const order of orders) {
          if (typeof order !== 'string') {
            mappedOrders.push(order)
            continue
          }

          const [columnName, direction] = order.split(':')
          if (!columnName) continue
          this.assertMappedKey(columnName)

          // Safe property access with type guard to handle runtime dynamic lookups
          const mappingValue = Object.prototype.hasOwnProperty.call(
            this.mapping,
            columnName,
          )
            ? this.mapping[columnName as keyof typeof this.mapping]
            : undefined

          // Get mapped column name
          const mappedColumn = (() => {
            if (typeof mappingValue === 'string') return mappingValue
            if (mappingValue?.column && typeof mappingValue.column === 'string')
              return mappingValue.column
            return columnName // Use original if no mapping
          })()

          const mappedOrder = direction
            ? `${mappedColumn}:${direction}`
            : mappedColumn
          mappedOrders.push(mappedOrder)
        }

        return Array.isArray(orderBy) ? mappedOrders : mappedOrders[0]
      })(input.orderBy),
      take: input.take,
      skip: input.skip,
    }

    return attr as P
  }

  private numberedKey(
    entries: ReadonlyMap<string, unknown>,
    name: string,
    number = 1,
  ): string {
    const key = `${name}#${number}`
    return entries.has(key) ? this.numberedKey(entries, name, number + 1) : key
  }

  private assertNoNamedProperty(filters: readonly unknown[]): void {
    const name = Object.keys(filters).find((key) => !/^\d+$/.test(key))
    if (name === undefined) return
    throw new QueryRunnerInvalidCriteriaException(
      name,
      'a filter array cannot have named conditions',
    )
  }

  private assertMappedKey(key: string): void {
    if (this.options.allowUnmappedKeys) return
    if (Object.prototype.hasOwnProperty.call(this.mapping, key)) return
    throw new QueryRunnerInvalidCriteriaException(
      key,
      'the key is not defined in rules',
    )
  }

  private assertFilterValue(
    key: string,
    value: unknown,
    hasCustomFilter: boolean,
  ): void {
    if (!this.isPlainObject(value)) {
      throw new QueryRunnerInvalidCriteriaException(
        key,
        'the condition must be a plain object of operators',
      )
    }
    if (hasCustomFilter) return

    for (const [operator, operand] of Object.entries(value)) {
      this.assertOperator(key, operator, operand)
    }
  }

  private assertOperator(
    key: string,
    operator: string,
    operand: unknown,
  ): void {
    if (!Object.prototype.hasOwnProperty.call(FILTER_OPERATORS, operator)) {
      throw new QueryRunnerInvalidCriteriaException(key, 'unknown operator')
    }
    if (operand === undefined || operand === null) return
    if (operator === 'in' && !Array.isArray(operand)) {
      throw new QueryRunnerInvalidCriteriaException(
        key,
        'operator "in" requires an array',
      )
    }
    const isLike = operator === 'contains' || operator === 'not_contains'
    if (isLike && typeof operand === 'object') {
      throw new QueryRunnerInvalidCriteriaException(
        key,
        `operator "${operator}" does not accept an array or an object`,
      )
    }
  }

  private isPlainObject(value: unknown): value is Record<string, unknown> {
    if (typeof value !== 'object' || value === null) return false
    const prototype: unknown = Object.getPrototypeOf(value)
    return prototype === null || Object.getPrototypeOf(prototype) === null
  }
}
