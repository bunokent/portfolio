type Props = {
  size?: number;
  className?: string;
};

/*
  Pixel "K" monogram on a 5×5 grid. Drawn with crisp square cells so it
  stays sharp at any size.
*/
export default function PixelMark({ size = 20, className }: Props) {
  return (
    <svg
      className={className ? `pixel-mark ${className}` : "pixel-mark"}
      width={size}
      height={size}
      viewBox="0 0 5 5"
      shapeRendering="crispEdges"
      aria-hidden="true"
      focusable="false"
    >
      <g fill="currentColor">
        <rect x="0" y="0" width="1" height="1" />
        <rect x="0" y="1" width="1" height="1" />
        <rect x="0" y="2" width="1" height="1" />
        <rect x="0" y="3" width="1" height="1" />
        <rect x="0" y="4" width="1" height="1" />
        <rect x="4" y="0" width="1" height="1" />
        <rect x="3" y="1" width="1" height="1" />
        <rect x="2" y="2" width="1" height="1" />
        <rect x="3" y="3" width="1" height="1" />
        <rect x="4" y="4" width="1" height="1" />
      </g>
    </svg>
  );
}
