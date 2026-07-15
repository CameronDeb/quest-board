import Link from "next/link";

export default function NotFound() {
  return (
    <main className="board-wrap" style={{ textAlign: "center", paddingTop: 80 }}>
      <div className="standings-head">
        <h2>This quest doesn&apos;t exist</h2>
        <p>The page you seek isn&apos;t pinned to any board we know</p>
      </div>
      <Link className="btn btn-wax" href="/" style={{ display: "inline-block" }}>
        Back to the quest board
      </Link>
    </main>
  );
}
