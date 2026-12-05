/**
 * Full browser entry point for applications that prefer one Anta runtime and
 * stylesheet over granular imports. It registers the browser elements and
 * re-exports the JSX API from `@antadesign/anta`.
 *
 * Pair it with `@antadesign/anta/bundle.css`. See the root declarations in
 * `./index.d.ts` for examples and the component guides in `../docs/components/`.
 */
import "./tokens.css"
import "./reset.css"
import "./elements"

export * from "./index"
