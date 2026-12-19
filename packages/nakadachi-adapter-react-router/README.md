# nakadachi-adapter-react-router

A adapter for [nakadachi](https://www.npmjs.com/package/@rym-lib/nakadachi) with [ReactRouter v7](https://reactrouter.com/).

## Installation

```
npm i @rym-lib/nakadachi
npm i @rym-lib/nakadachi-adapter-react-router
```

## Usage

```tsx
import { redirect, data, useLoaderData } from 'react-router'

import { nakadachi } from '@rym-lib/nakadachi'
import {
  createAdapter,
  type ErrorHandler,
} from '@rym-lib/nakadachi-adapter-react-router'

import type { Route } from './+types/route'

export const loader = async (args: Route.LoaderArgs) => {
  const app = nakadachi(createAdapter(args, { handleError: onError }))

  app.on('prepare', () => {
    // do anything prepare process
  })

  return await app.interact(async (done, input, context) => {
    // do anything interaction process.

    done({
      data: {
        message: 'hello world',
      },
    })
  })
}

const onError: ErrorHandler = (error, input, context) => {
  if (error instanceof UnauthorizedException) {
    return redirect('/login')
  }
  if (error instanceof InvalidRequestParameterException) {
    return data({ error }, { status: 400 })
  }
  throw data({ error }, { status: 500 })
}

export default function RouteView() {
  const { message } = useLoaderData<typeof loader>()

  // ...
}
```

## Options

`createAdapter(args, options)` takes the following options.

| Option                | Type           | Default    | Description                                                                                                                                                                                                                                   |
| --------------------- | -------------- | ---------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `handleError`         | `ErrorHandler` | (required) | Called with `(error, input, context)` when an interaction results in an error. Its return value becomes the response.                                                                                                                         |
| `bodyLimit`           | `number`       | `102400`   | Maximum request body size in bytes. A larger body is rejected by throwing a `413 Payload Too Large` `Response` before it is parsed. Set `Infinity` to disable the limit. `createAdapter` throws a `RangeError` for `NaN` or a negative value. |
| `preserveEmptyString` | `boolean`      | `false`    | Keeps fields whose value is an empty string when parsing `application/x-www-form-urlencoded` bodies. By default they are dropped.                                                                                                             |

The body size is checked against the `Content-Length` header first, and the received bytes are counted while the stream is read, so the limit also applies when the header is missing or wrong.
