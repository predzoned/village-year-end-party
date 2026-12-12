const PIECE_COUNT = 60;
const COLORS = ["#ffc23c", "#e8384f", "#f3f8f4", "#2f9e6b"];

// Spread by fixed steps instead of random numbers, so the server and the browser draw the same pieces.
function pieceStyle(index: number): React.CSSProperties {
  return {
    left: `${(index * 37) % 100}%`,
    backgroundColor: COLORS[index % COLORS.length],
    animation: `confetti-fall ${3 + (index % 5) * 0.5}s ${(index % 12) * 0.12}s linear both`,
    ["--confetti-turn" as string]: `${360 + (index % 7) * 140}deg`,
  };
}

function Confetti() {
  return (
    <div
      data-slot="confetti"
      aria-hidden="true"
      className="confetti pointer-events-none fixed inset-0 z-50 overflow-hidden"
    >
      {Array.from({ length: PIECE_COUNT }, (_, index) => (
        <span
          key={index}
          className="absolute top-0 h-4 w-2.5 rounded-[2px]"
          style={pieceStyle(index)}
        />
      ))}
    </div>
  );
}

export { Confetti };
