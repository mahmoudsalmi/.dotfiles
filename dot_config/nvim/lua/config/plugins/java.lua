return {
  {
    "JetBrains/intellij-lsp.nvim",
    -- Must load at startup so it can import the generated Gradle sandbox
    -- before a Java source buffer is opened.
    opts = {},
  },
}
