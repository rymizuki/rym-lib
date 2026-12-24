import type { BindValue, SeederOptions, Statement, Value } from './seeder-types'

const UNQUOTED_IDENTIFIER =
  /^[A-Za-z_][A-Za-z0-9_]*(\.[A-Za-z_][A-Za-z0-9_]*)*$/

export class SeederSqlBuilder {
  static fromOptions(options: SeederOptions): SeederSqlBuilder {
    const quote_char = options.quote ?? '`'
    const placeholder_char =
      options.placeholder || (quote_char === '`' ? '?' : '$')
    return new SeederSqlBuilder(quote_char, placeholder_char)
  }

  constructor(
    private readonly quote_char: '`' | '"' | '',
    private readonly placeholder_char: '$' | '?',
  ) {}

  readsSchema(): boolean {
    return this.placeholder_char === '$'
  }

  columnsOf(table: string): Statement {
    return {
      sql: `SELECT column_name, data_type, is_nullable FROM information_schema.columns WHERE table_schema = current_schema() AND table_name = ${this.placeholder(0)}`,
      values: [table],
    }
  }

  selectByPk(
    table: string,
    pk: string,
    pk_value: Value | undefined,
  ): Statement {
    return {
      sql: `SELECT * FROM ${this.quote(table)} WHERE ${this.quote(pk)} = ${this.placeholder(0)} LIMIT 1`,
      values: [pk_value],
    }
  }

  selectByPks(table: string, pk: string, pk_values: BindValue[]): Statement {
    const placeholders = pk_values.map((_, index) => this.placeholder(index))
    return {
      sql: `SELECT * FROM ${this.quote(table)} WHERE ${this.quote(pk)} IN (${placeholders.join(', ')})`,
      values: pk_values,
    }
  }

  insert(table: string, columns: string[], rows: BindValue[][]): Statement {
    const quoted_columns = columns.map((column) => this.quote(column))
    const row_placeholders = rows.map((_, row_index) => {
      const placeholders = columns.map((_, column_index) =>
        this.placeholder(row_index * columns.length + column_index),
      )
      return `(${placeholders.join(', ')})`
    })
    return {
      sql: `INSERT INTO ${this.quote(table)} (${quoted_columns.join(', ')}) VALUES ${row_placeholders.join(', ')}`,
      values: rows.flat(),
    }
  }

  update(
    table: string,
    pk: string,
    set_columns: string[],
    set_values: BindValue[],
    pk_value: Value | undefined,
  ): Statement {
    const setters = set_columns.map(
      (column, index) => `${this.quote(column)} = ${this.placeholder(index)}`,
    )
    return {
      sql: `UPDATE ${this.quote(table)} SET ${setters.join(', ')} WHERE ${this.quote(pk)} = ${this.placeholder(set_columns.length)}`,
      values: [...set_values, pk_value],
    }
  }

  private quote(identifier: string): string {
    this.assertSafeIdentifier(identifier)
    if (!this.quote_char) return identifier

    const escaped = identifier.replaceAll(
      this.quote_char,
      this.quote_char.repeat(2),
    )
    return `${this.quote_char}${escaped}${this.quote_char}`
  }

  private assertSafeIdentifier(identifier: string): void {
    const collidesWithPlaceholder =
      this.placeholder_char === '?' && identifier.includes('?')
    const unsafeUnquoted =
      !this.quote_char && !UNQUOTED_IDENTIFIER.test(identifier)
    if (!collidesWithPlaceholder && !unsafeUnquoted) return
    throw new Error(`unsafe identifier: ${JSON.stringify(identifier)}`)
  }

  private placeholder(index: number): string {
    if (this.placeholder_char === '?') return '?'
    return `${this.placeholder_char}${index + 1}`
  }
}
