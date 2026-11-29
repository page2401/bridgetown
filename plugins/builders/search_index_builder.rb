# frozen_string_literal: true

require "json"
require "cgi"

class Builders::SearchIndexBuilder < SiteBuilder
  def build
    hook :site, :post_write do |site|
      docs = site.collections.pages.resources
        .reject { |res| res.data.exclude_from_search }
        .sort_by { |res| res.relative_url.to_s }
        .map do |res|
          raw_html = res.content.to_s
          plain_text = CGI.unescapeHTML(
            raw_html
              .gsub(%r{<script\b[^>]*>.*?</script>}mi, " ")
              .gsub(%r{<style\b[^>]*>.*?</style>}mi, " ")
              .gsub(%r{<[^>]+>}, " ")
          ).gsub(/\s+/, " ").strip

          {
            title: res.data.title.to_s,
            description: res.data.description.to_s,
            location: res.relative_url,
            url: res.relative_url,
            text: plain_text,
          }
        end

      payload = {
        generator: "Bridgetown v#{Bridgetown::VERSION} SiteBuilder (SearchIndexBuilder)",
        config: {
          lang: %w[zh en],
          separator: "[\\s\\-]+",
        },
        docs: docs,
      }

      File.write(site.in_dest_dir("search_index.json"), JSON.pretty_generate(payload))
    end
  end
end
