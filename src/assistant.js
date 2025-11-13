/**
 * Send user's input, assistant context and session id to Watson to process
 * and returns an output based on assistant's knowledge base.
 *
 * @param {Object} input The text message to send to Watson
 * @param {Object} context The context managed by Watson
 * @param {String} session_id The session id managed by Watson
 * 
 * @return {Object} Returns the complete object
 */
const WatsonAssistantV2 = require('ibm-watson/assistant/v2')
const assistant = new WatsonAssistantV2({
    version: '2019-02-28',
    iam_apikey: '{iam_apikey}',
    url: 'https://gateway.watsonplatform.net/assistant/api',
})

async function main(params) {
    async function sendMessage(assistant, params = {}) {
  try {
    // Ensure params object
    params = { ...params };

    // Create session if missing
    if (!params.session_id) {
      const sessionResponse = await assistant.createSession({
        assistant_id: process.env.ASSISTANT_ID || '{assistant_id}',
      });

      params.session_id = sessionResponse.session_id;
      console.log(`[INFO] Created new session: ${params.session_id}`);
    }

    // Validate input
    if (!params.input?.text) {
      throw new Error('Input text is required.');
    }

    // Prepare payload
    const payload = {
      assistant_id: process.env.ASSISTANT_ID || '{assistant_id}',
      session_id: params.session_id,
      input: {
        text: params.input.text,
        options: {
          return_context: true,
        },
      },
      context: params.context || {},
    };

    console.log(`[DEBUG] Sending payload: ${JSON.stringify(payload, null, 2)}`);

    // Send message to assistant
    const response = await assistant.message(payload);

    // Attach session_id to response for continuity
    return {
      ...response,
      session_id: params.session_id,
    };

  } catch (error) {
    console.error(`[ERROR] ${error.message}`);
    console.error(error.stack);
    return {
      error: true,
      message: error.message,
      stack: error.stack,
    };
  }
}

}

exports.main = main
