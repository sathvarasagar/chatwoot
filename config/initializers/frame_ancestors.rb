# Let the dashboard be embedded by the listed sites (e.g. the AI BOS CRM's WhatsApp Inbox page).
# FRAME_ANCESTORS: space-separated origins, e.g. "https://crm.mayarecycling.com.au". Unset = Rails default (same origin only).
if (origins = ENV['FRAME_ANCESTORS'].presence)
  headers = Rails.application.config.action_dispatch.default_headers
  headers.delete('X-Frame-Options')
  headers['Content-Security-Policy'] = "frame-ancestors 'self' #{origins}"
end
