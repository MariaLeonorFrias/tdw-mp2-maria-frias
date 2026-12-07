
import { render, screen } from "@testing-library/react";
import LoadingScreen from "./paginas/componentes_gerais/LoadingScreen";

test("apresenta o ecrã de carregamento inicial", () => {
  render(<LoadingScreen />);

  expect(
      screen.getByRole("status", {
        name: "A carregar Career Hub",
      }),
  ).toBeInTheDocument();

  expect(
      screen.getByRole("img", {
        name: "Career Hub",
      }),
  ).toBeInTheDocument();
});
