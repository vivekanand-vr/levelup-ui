import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { selectTheme } from "@/store/selectors";
import { themeToggled } from "@/store/settingsSlice";

export function ThemeButton() {
  const theme = useAppSelector(selectTheme);
  const dispatch = useAppDispatch();
  return (
    <Button
      variant="ghost"
      size="icon"
      onClick={() => dispatch(themeToggled())}
      aria-label="Toggle dark / light theme"
      title="Toggle theme"
    >
      <Icon name={theme === "dark" ? "sun" : "moon"} />
    </Button>
  );
}
