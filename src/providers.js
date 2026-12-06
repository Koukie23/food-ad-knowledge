function notConfigured(kind) {
  const messages = {
    creative: '创意生成还没接入。可以先手写创意并确认。',
    script: '脚本生成还没接入。可以先手写脚本并确认。',
    video: '现在还不能生成视频。',
  };
  const error = new Error(kind);
  error.status = 501;
  error.body = {
    error: kind === 'video' ? 'minimax_not_configured' : `${kind}_agent_not_configured`,
    message: messages[kind],
  };
  return error;
}

module.exports = { notConfigured };
