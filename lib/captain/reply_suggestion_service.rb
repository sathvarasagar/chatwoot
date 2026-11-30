class Captain::ReplySuggestionService < Captain::BaseTaskService
  pattr_initialize [:account!, :conversation_display_id!, :user!]

  SPEAKER_LABEL = /\A\s*(?:User|Customer|Support Agent|Agent|Bot|Assistant)\s*:\s*/i

  def perform
    response = make_api_call(
      feature: 'editor',
      messages: [
        { role: 'system', content: system_prompt },
        { role: 'user', content: formatted_conversation }
      ]
    )
    # small self-hosted models (e.g. Ollama llama3.1) sometimes echo the "User:" style labels from the transcript
    response[:message] = response[:message].sub(SPEAKER_LABEL, '') if response.is_a?(Hash) && response[:message].is_a?(String)
    response
  end

  private

  # Per-account business facts the agent team maintains as the canned response with short code `ai-context`
  def business_context
    account.canned_responses.find_by(short_code: 'ai-context')&.content.presence
  end

  def system_prompt
    template = prompt_from_file('reply')
    render_liquid_template(template, prompt_variables)
  end

  def prompt_variables
    {
      'channel_type' => conversation.inbox.channel_type,
      'agent_name' => user.name,
      'agent_signature' => user.message_signature.presence,
      'business_context' => business_context
    }
  end

  def render_liquid_template(template_content, variables = {})
    Liquid::Template.parse(template_content).render(variables)
  end

  def formatted_conversation
    LlmFormatter::ConversationLlmFormatter.new(conversation).format(token_limit: TOKEN_LIMIT)
  end

  def event_name
    'reply_suggestion'
  end

  def use_account_openai_hook?
    true
  end
end

Captain::ReplySuggestionService.prepend_mod_with('Captain::ReplySuggestionService')
