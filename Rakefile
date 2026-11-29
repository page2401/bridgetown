# frozen_string_literal: true

require "bridgetown"

Bridgetown.load_tasks

task default: :build

desc "Build the Bridgetown static benchmark site"
task build: :clean do
  Bridgetown::Commands::Build.start
end

desc "Clean output and cache directories"
task :clean do
  Bridgetown::Commands::Clean.start
end
