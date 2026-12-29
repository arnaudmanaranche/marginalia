import { CodeBlock } from '../../src/components/CodeBlock';

const DIFF = `@@ -12,3 +12,3 @@ export function total(cart: Cart) {
   const sum = cart.items.reduce(add, 0);
-  return sum - sum * cart.coupon;
+  return Math.max(0, sum - sum * cart.coupon);
 }`;

export default function CodeBlockDiff() {
  return (
    <div className="w-full max-w-lg"><CodeBlock lang="diff" text={DIFF}>{DIFF}</CodeBlock></div>
  );
}
