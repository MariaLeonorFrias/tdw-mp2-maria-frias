
import { render, screen } from "@testing-library/react";
import App from "./App";
import { onAuthStateChanged } from "firebase/auth";

jest.mock("firebase/auth", () => ({
  onAuthStateChanged: jest.fn(),
  signOut: jest.fn(),
}));

jest.mock("./firebase/Firebaseconfig", () => ({
  auth: {},
}));

test("apresenta o estado de carregamento inicial", () => {
  onAuthStateChanged.mockReturnValue(() => {});

  render(<App />);

  expect(
      screen.getByText("A carregar Career Hub...")
  ).toBeInTheDocument();
});
