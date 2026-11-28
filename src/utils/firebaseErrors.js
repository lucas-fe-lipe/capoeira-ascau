export function traduzirErroFirebase(err, fallback = 'Ocorreu um erro inesperado.') {
  if (!err) return fallback;

  const code = String(err.code || '').toLowerCase();
  const msg = String(err.message || err || '').toLowerCase();

  if (
    code.includes('permission-denied') ||
    msg.includes('missing or insufficient permissions') ||
    msg.includes('permission_denied')
  ) {
    return 'Permissão insuficiente no Firebase. Verifique se você está conectado como administrador e se as regras do arquivo firestore.rules foram publicadas no Console do Firebase.';
  }

  if (code.includes('unauthenticated') || msg.includes('unauthenticated')) {
    return 'Sua sessão expirou. Saia da conta e entre novamente.';
  }

  if (code.includes('unavailable') || msg.includes('network') || msg.includes('offline')) {
    return 'Sem conexão com o servidor. Verifique sua internet e tente novamente.';
  }

  if (code.includes('resource-exhausted') || msg.includes('quota')) {
    return 'Limite de uso temporário atingido. Tente novamente mais tarde.';
  }

  if (code.includes('invalid-argument') || msg.includes('exceeds the maximum allowed size')) {
    return 'Os dados enviados são muito grandes. Tente usar uma imagem menor.';
  }

  if (code.includes('not-found')) {
    return 'Registro não encontrado no banco de dados.';
  }

  if (
    code === 'auth/invalid-credential' ||
    code === 'auth/wrong-password' ||
    code === 'auth/user-not-found'
  ) {
    return 'E-mail ou senha incorretos.';
  }

  if (code === 'auth/email-already-in-use') {
    return 'Este e-mail já está cadastrado.';
  }

  if (code === 'auth/weak-password') {
    return 'A senha deve ter pelo menos 6 caracteres.';
  }

  if (code === 'auth/invalid-email') {
    return 'Digite um endereço de e-mail válido.';
  }

  if (code === 'auth/too-many-requests') {
    return 'Muitas tentativas seguidas. Aguarde alguns minutos e tente novamente.';
  }

  if (code === 'auth/requires-recent-login') {
    return 'Por segurança, saia da conta, entre novamente e tente de novo.';
  }

  if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
    return 'O login com o Google foi cancelado.';
  }

  if (code === 'auth/popup-blocked') {
    return 'O navegador bloqueou a janela do Google. Libere os pop-ups e tente novamente.';
  }

  return fallback;
}
