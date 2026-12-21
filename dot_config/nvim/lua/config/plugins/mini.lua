return {
  {
    "echasnovski/mini.nvim",
    config = function()
      require("mini.statusline").setup({ use_icons = true })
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
