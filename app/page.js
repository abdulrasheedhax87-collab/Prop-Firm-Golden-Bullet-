import Calculator from "./calculator";

export default function Home() {
  return (
    <main
      style={{
        maxWidth: 640,
        margin: "0 auto",
        padding: "48px 20px",
        textAlign: "center",
      }}
    >
      <h1 style={{ fontSize: 36, color: "#fbbf24" }}>
        Challenge Calculator
      </h1>
      <p style={{ fontSize: 18, lineHeight: 1.6 }}>
        A free, open source tool to help traders plan their risk before
        taking a prop firm challenge.
      </p>
      <Calculator />
    </main>
  );
}
