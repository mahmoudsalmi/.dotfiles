-- Rex bindings adapted from ~/.config/ghostty/config.
-- Keep Ghostty as the source of truth; these are Rex action equivalents.

-- Pane navigation and resizing (native Mac modifiers, no tmux prefix).
rex.bind("cmd+alt+left", "pane.focus", { direction = "left" })
rex.bind("cmd+alt+right", "pane.focus", { direction = "right" })
rex.bind("cmd+alt+up", "pane.focus", { direction = "up" })
rex.bind("cmd+alt+down", "pane.focus", { direction = "down" })

rex.bind("cmd+ctrl+left", "pane.resize", { direction = "left", amount = 5 })
rex.bind("cmd+ctrl+right", "pane.resize", { direction = "right", amount = 5 })
rex.bind("cmd+ctrl+up", "pane.resize", { direction = "up", amount = 5 })
rex.bind("cmd+ctrl+down", "pane.resize", { direction = "down", amount = 5 })

-- Splits and layout.
rex.bind("cmd+d", "pane.split.right")
rex.bind("shift+cmd+d", "pane.split.down")
rex.bind("ctrl+cmd+=", "pane.balance")
rex.bind("cmd+shift+left_bracket", "pane.focus_previous")
rex.bind("cmd+shift+right_bracket", "pane.focus_next")

-- Tabs and windows.
rex.bind("ctrl+tab", "client.tab.next")
rex.bind("ctrl+shift+tab", "client.tab.previous")
rex.bind("cmd+t", "client.tab.new")
rex.bind("cmd+n", "client.window.new")

-- Ghostty terminal and application shortcuts.
rex.bind("cmd+a", "pane.select_all")
rex.bind("cmd+c", "pane.copy")
rex.bind("cmd+v", "pane.paste")
rex.bind("cmd+k", "com.superlogical.terminal.clear")
rex.bind("cmd+p", "session.switch")
rex.bind("cmd+enter", "client.window.fullscreen.toggle")
rex.bind("ctrl+cmd+f", "client.window.fullscreen.toggle")
rex.bind("shift+cmd+,", "client.config.reload")

-- Font size.
rex.bind("cmd+equal", "client.font.increase")
rex.bind("cmd+plus", "client.font.increase")
rex.bind("cmd+minus", "client.font.decrease")
rex.bind("cmd+0", "client.font.reset")

-- Prompt and scrollback navigation.
rex.bind("cmd+down", "client.prompt.next")
rex.bind("cmd+shift+down", "client.prompt.next")
rex.bind("cmd+up", "client.prompt.previous")
rex.bind("cmd+shift+up", "client.prompt.previous")
rex.bind("cmd+page_down", "client.scroll.page_down")
rex.bind("cmd+page_up", "client.scroll.page_up")
rex.bind("cmd+end", "client.scroll.bottom")
rex.bind("cmd+home", "client.scroll.top")

-- Preserve Ghostty's readline-style line navigation.
rex.bind("cmd+left", "pane.send_key", { key = "ctrl+a" })
rex.bind("cmd+right", "pane.send_key", { key = "ctrl+e" })
