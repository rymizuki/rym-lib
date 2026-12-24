import { Exception } from '@rym-lib/exception'

import { QueryRunnerCriteria } from './interfaces'

export class QueryRunnerResourceNotFoundException extends Exception {
  constructor(
    public resource: string,
    public criteria: QueryRunnerCriteria<any>,
  ) {
    super(
      `Query Runner could not find record${
        resource ? ` in "${resource}"` : ''
      }, by query "${JSON.stringify(criteria)}"`,
    )
  }
}

/**
 * filter / orderBy の指定を受け付けられない場合の例外。`key` は問題のあったキー。
 */
export class QueryRunnerInvalidCriteriaException extends Exception {
  constructor(
    public key: string,
    reason: string,
  ) {
    super(`Query Runner received invalid criteria at key "${key}": ${reason}`)
  }
}
