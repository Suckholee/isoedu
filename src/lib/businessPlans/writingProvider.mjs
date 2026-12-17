// Keep existing document validators and storage formats when switching writers.
export function writingProvider() {
  const provider = process.env.BUSINESS_PLAN_WRITER_PROVIDER || (process.env.GEMINI_API_KEY ? 'gemini' : 'openai');
  if (!['gemini', 'openai'].includes(provider)) throw Error('사업계획서 작성 AI 연결 설정을 확인해 주세요.');
  return provider;
}

export function writingApiKey() {
  return writingProvider() === 'gemini' ? process.env.GEMINI_API_KEY : process.env.OPENAI_API_KEY;
}

export function writingFetch(fetchImpl) {
  if (writingProvider() !== 'gemini') return fetchImpl;
  return async (_url, options) => {
    if (!writingApiKey()) throw Error('Gemini API 연결 설정이 필요합니다.');
    const request = JSON.parse(options.body);
    const model = process.env.GEMINI_WRITING_MODEL || 'gemini-4-argon';
    const input = typeof request.input === 'string' ? request.input : request.input.flatMap(message => message.content.map(part => {
      if (part.type === 'input_text') return {type: 'text', text: part.text};
      const match = /^data:(image\/[a-z0-9.+-]+);base64,([A-Za-z0-9+/=]+)$/i.exec(part.image_url || '');
      if (!match) throw Error('작성에 사용할 원문 이미지 형식을 확인해 주세요.');
      return {type: 'image', mime_type: match[1], data: match[2]};
    }));
    const response = await fetchImpl('https://generativelanguage.googleapis.com/v1beta/interactions', {
      method: 'POST',
      headers: {'x-goog-api-key': writingApiKey(), 'Content-Type': 'application/json', 'Api-Revision': '2026-05-20'},
      signal: options.signal,
      body: JSON.stringify({
        model,
        store: false,
        system_instruction: request.instructions,
        input,
        generation_config: {max_output_tokens: request.max_output_tokens, thinking_level: 'low'},
        response_format: {type: 'text', mime_type: 'application/json', schema: request.text.format.schema},
      }),
    });
    if (!response.ok) return response;
    const result = await response.json();
    const content = (result.steps || []).filter(step => step.type === 'model_output').flatMap(step => step.content || []);
    return Response.json({
      status: result.status,
      id: result.id,
      model: result.model || model,
      providerName: 'Google Gemini',
      usage: result.usage || null,
      output: [{content: content.map(part => part.type === 'text' ? {type: 'output_text', text: part.text} : {type: 'refusal'})}],
    });
  };
}
