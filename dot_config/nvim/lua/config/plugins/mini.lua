return {
  {
    "echasnovski/mini.nvim",
    config = function()
      require("mini.statusline").setup({ use_icons = true })
      require("mini.pick").setup()
      require("mini.extra").setup()

      local function git_root()
        local result = vim.system({ "git", "rev-parse", "--show-toplevel" }, { text = true }):wait()
        return result.code == 0 and vim.trim(result.stdout) or vim.fn.getcwd()
      end

      local pick, extra = MiniPick.builtin, MiniExtra.pickers
      local map = function(key, callback, desc)
        vim.keymap.set("n", "<leader>m" .. key, callback, { desc = "Mini: " .. desc })
      end

      map("f", function()
        pick.files({}, { source = { cwd = git_root() } })
      end, "files (repo)")
      map("g", function()
        pick.grep_live({}, { source = { cwd = git_root() } })
      end, "live grep (repo)")
      map("b", pick.buffers, "buffers")
      map("h", pick.help, "help tags")
      map("e", function()
        extra.explorer({ cwd = git_root() })
      end, "file explorer")
      map("c", extra.commands, "commands")
      map("k", extra.keymaps, "keymaps")
      map("o", extra.options, "options")
      map("d", extra.diagnostic, "diagnostics")
      map("r", function()
        extra.lsp({ scope = "references" })
      end, "LSP references")
      map("s", function()
        extra.lsp({ scope = "document_symbol" })
      end, "document symbols")
      map("w", function()
        extra.lsp({ scope = "workspace_symbol_live" })
      end, "workspace symbols")
      map("G", extra.git_commits, "Git commits")
      map("B", extra.git_branches, "Git branches")
      map("H", extra.git_hunks, "Git hunks")
      map("R", extra.registers, "registers")
      map("M", extra.marks, "marks")
      map("C", function()
        pick.files({}, { source = { cwd = vim.fn.stdpath("config") } })
      end, "config files")
      map("P", function()
        pick.files({}, { source = { cwd = vim.fs.joinpath(vim.fn.stdpath("data"), "lazy") } })
      end, "plugin files")

      require("mini.clue").setup({
        triggers = {
          { mode = { "n", "x" }, keys = "<Leader>" },
          { mode = "n", keys = "g" },
          { mode = "n", keys = "[" },
          { mode = "n", keys = "]" },
        },
        window = {
          delay = 300,
        },
      })
    end,
  },
  {
    "echasnovski/mini.icons",
    config = function()
      require("mini.icons").setup()
    end,
  },
}
