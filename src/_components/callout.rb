# frozen_string_literal: true

class Callout < Bridgetown::Component
  def initialize(type: "info", title: nil)
    @type = type.to_s
    @title = title
  end
end
