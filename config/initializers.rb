# frozen_string_literal: true

Bridgetown.configure do |config|
  url "https://page.2401.xyz"
  base_path "/bridgetown"
  template_engine "serbea"
  permalink "pretty"
  timezone "UTC"

  kramdown do
    input "GFM"
    hard_wrap false
    syntax_highlighter "rouge"
    math_engine "mathjax"
  end

  config.defaults << {
    "scope"  => { "path" => "" },
    "values" => { "layout" => "default" },
  }
end
