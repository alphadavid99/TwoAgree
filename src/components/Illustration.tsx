import { ILLUSTRATIONS, type IllustrationName } from "../brand/illustrations";

// One picture from the registry. Always decorative: every illustration sits
// beside words that already say what it means, so it is hidden from screen
// readers. Width and height are set so the space is held before it loads.
export function Illustration({
  name,
  sizes,
  eager,
  className,
}: {
  name: IllustrationName;
  /** How wide it is shown, as an <img sizes> value. */
  sizes: string;
  /** The first thing on screen: load it at once. Everything else waits. */
  eager?: boolean;
  className?: string;
}) {
  const { files, width, height } = ILLUSTRATIONS[name];
  return (
    <img
      className={className}
      src={files[files.length - 1][0]}
      srcSet={files.map(([url, w]) => `${url} ${w}w`).join(", ")}
      sizes={sizes}
      width={width}
      height={height}
      alt=""
      aria-hidden="true"
      draggable={false}
      decoding={eager ? "sync" : "async"}
      loading={eager ? "eager" : "lazy"}
      fetchPriority={eager ? "high" : "auto"}
    />
  );
}
