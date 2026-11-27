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
      <rect x="0.625" y="0.625" width={temPonta ? xPonta - 0.625 : 46.75} height="12.375" fill={topo} />
      <rect x="0.625" y="13" width={temPonta ? xPonta - 0.625 : 46.75} height="12.375" fill={base} />

      {/* Pontas (quando a corda possui ponta de outra cor) */}
      {temPonta && (
        <>
          <rect x={xPonta} y="0.625" width={47.375 - xPonta} height="12.375" fill={corda.ponta[0]} />
          <rect x={xPonta} y="13" width={47.375 - xPonta} height="12.375" fill={corda.ponta[1]} />
        </>
      )}

      {/* Divisória horizontal central */}
      <line x1="0.625" y1="13" x2="47.375" y2="13" stroke="#000000" strokeWidth="1.1" />

      {/* Divisória vertical da ponta */}
      {temPonta && (
        <line x1={xPonta} y1="0.625" x2={xPonta} y2="25.375" stroke="#000000" strokeWidth="1.1" />
      )}

      {/* Contorno externo preto (50% da espessura anterior) */}
      <rect
        x="0.625"
        y="0.625"
        width="46.75"
        height="24.75"
        fill="none"
        stroke="#000000"
        strokeWidth="1.25"
      />
    </svg>
  );
}
