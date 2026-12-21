vim.cmd [[
  anoremenu PopUp.References <cmd>Telescope lsp_references<CR>
  nnoremenu PopUp.Back       <C-T>
]]

local group = vim.api.nvim_create_augroup("nvim_popupmenu", { clear = true })

vim.api.nvim_create_autocmd("MenuPopup", {
  pattern = "*",
  group = group,
  desc = "Enable context-menu actions when available",
  callback = function()
    vim.cmd [[ amenu disable PopUp.References ]]
    if vim.lsp.get_clients({ bufnr = 0 })[1] then
      vim.cmd [[ amenu enable PopUp.References ]]
    end
  end,
})
