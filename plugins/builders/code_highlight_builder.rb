# frozen_string_literal: true

require "rouge"

class Builders::CodeHighlightBuilder < SiteBuilder
  def build
    helper :rouge_code do |lang, filename: nil, linenos: false, mark_lines: [], &block|
      raw_code = helpers.view.capture(&block).to_s.gsub(/\A(?:\r?\n)+|(?:\r?\n)+\z/, "")
      expanded_lines = Array(mark_lines).flat_map { |item| item.is_a?(Range) ? item.to_a : item.to_i }

      formatter = Rouge::Formatters::HTML.new
      unless expanded_lines.empty?
        formatter = Rouge::Formatters::HTMLLineHighlighter.new(
          formatter,
          highlight_lines: expanded_lines,
          highlight_line_class: "hll"
        )
      end
      if linenos
        formatter = Rouge::Formatters::HTMLTable.new(
          formatter,
          table_class: "rouge-table",
          gutter_class: "gutter",
          code_class: "code"
        )
      end

      lexer = Rouge::Lexer.find_fancy(lang.to_s, raw_code) || Rouge::Lexers::PlainText
      rendered = formatter.format(lexer.lex(raw_code))
        .gsub(%r{<span class="hll">(.*?)\n</span>}m, "<span class=\"hll\">\\1</span>\n")
        .chomp
      safe_lang = lang.to_s.tr("+", "-")

      body_html = if linenos
                    "<figure class=\"highlight\"><div class=\"code-scroll\" data-lang=\"#{safe_lang}\">#{rendered}</div></figure>"
                  else
                    "<figure class=\"highlight\"><pre><code class=\"language-#{safe_lang}\" data-lang=\"#{safe_lang}\">#{rendered}</code></pre></figure>"
                  end

      header_html = filename ? "<div class=\"code-filename\">#{Erubi.h(filename)}</div>\n" : ""
      "#{header_html}#{body_html}".html_safe
    end
  end
end
