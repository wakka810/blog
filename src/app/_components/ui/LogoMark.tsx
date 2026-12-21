type Props = {
  className?: string;
  inverted?: boolean;
};

const LogoMark: React.FC<Props> = (props) => {
  const { className, inverted = false } = props;
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true" className={className}>
      <rect
        width="32"
        height="32"
        className={inverted ? "fill-wash" : "fill-ink"}
      />
      <rect x="2" y="2" width="28" height="28" fill="#0068c8" />
      <rect x="2" y="2" width="28" height="10" fill="#00387d" opacity="0.72" />
      <path
        d="M2 23c4-3 8-2 12-4 5-2 9-5 16-3v14H2z"
        fill="#ffffff"
        opacity="0.88"
      />
    </svg>
  );
};

export default LogoMark;
