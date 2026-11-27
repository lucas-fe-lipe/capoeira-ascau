export default function CordaIcon({ corda }) {
  const [topo, base] = corda.faixas || ['#ffffff', '#ffffff'];
  const temPonta = Array.isArray(corda.ponta) && corda.ponta.length === 2;
  const xPonta = 34;

  return (
    <svg
      width="48"
      height="26"
      viewBox="0 0 48 26"
      className="shrink-0 block"
      aria-hidden="true"
    >
      {/* Corpo principal */}
      <rect x="1.25" y="1.25" width={temPonta ? xPonta - 1.25 : 45.5} height="11.75" fill={topo} />
      <rect x="1.25" y="13" width={temPonta ? xPonta - 1.25 : 45.5} height="11.75" fill={base} />

      {/* Pontas (quando a corda possui ponta de outra cor) */}
      {temPonta && (
        <>
          <rect x={xPonta} y="1.25" width={46.75 - xPonta} height="11.75" fill={corda.ponta[0]} />
          <rect x={xPonta} y="13" width={46.75 - xPonta} height="11.75" fill={corda.ponta[1]} />
        </>
      )}

      {/* Divisória horizontal central */}
      <line x1="1" y1="13" x2="47" y2="13" stroke="#000000" strokeWidth="2.2" />

      {/* Divisória vertical da ponta */}
      {temPonta && (
        <line x1={xPonta} y1="1" x2={xPonta} y2="25" stroke="#000000" strokeWidth="2.2" />
      )}

      {/* Contorno externo preto */}
      <rect
        x="1.25"
        y="1.25"
        width="45.5"
        height="23.5"
        fill="none"
        stroke="#000000"
        strokeWidth="2.5"
      />
    </svg>
  );
}
