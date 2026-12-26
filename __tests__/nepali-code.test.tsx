import { act, fireEvent, render, screen } from "@testing-library/react"

import { NepaliCodeInput } from "@/registry/nepali/ui/nepali-code-input"

const field = () => screen.getByRole("textbox") as HTMLInputElement
const type = (value: string) => fireEvent.change(field(), { target: { value } })

describe("NepaliCodeInput", () => {
  it("takes both kinds of digits, and gives English ones", () => {
    const change = jest.fn(), complete = jest.fn()
    const { container } = render(<NepaliCodeInput onValueChange={change} onComplete={complete} locale="ne" />)
    expect(field()).toHaveAccessibleName("६ अङ्कको कोड")
    type("१२3")
    expect(change).toHaveBeenLastCalledWith("123")
    expect(container).toHaveTextContent("१२३")
    expect(complete).not.toHaveBeenCalled()
    type("123४५६")
    expect(complete).toHaveBeenCalledWith("123456")
    type("1234567")
    expect(complete).toHaveBeenCalledTimes(1)
  })
  it("finds the code in a pasted message, and refuses letters", () => {
    const change = jest.fn()
    render(<NepaliCodeInput length={4} onValueChange={change} />)
    type("Your code is 48-21.")
    expect(change).toHaveBeenLastCalledWith("4821")
    type("4821x")
    expect(change).toHaveBeenCalledTimes(1)
  })
  it("is an ordinary field in a form", () => {
    jest.useFakeTimers()
    const { container } = render(<form><NepaliCodeInput name="code" required length={4} /></form>)
    const form = container.querySelector("form")!
    expect(form.checkValidity()).toBe(false)
    type("12")
    expect(field().validationMessage).toBe("Enter the whole code.")
    type("१२३४")
    expect(form.checkValidity()).toBe(true)
    expect(new FormData(form).get("code")).toBe("1234")
    form.reset()
    act(() => void jest.runAllTimers())
    expect(field()).toHaveValue("")
    jest.useRealTimers()
  })
  it("follows its value", () => {
    const { rerender } = render(<NepaliCodeInput value="12" />)
    type("123")
    expect(field()).toHaveValue("12")
    rerender(<NepaliCodeInput value="" />)
    expect(field()).toHaveValue("")
  })

  describe("send again", () => {
    beforeEach(() => jest.useFakeTimers())
    afterEach(() => jest.useRealTimers())
    const button = () => screen.getByRole("button")
    const wait = (seconds: number) => act(() => void jest.advanceTimersByTime(seconds * 1000))

    it("counts down, sends, empties the field and counts again", async () => {
      const resend = jest.fn()
      render(<NepaliCodeInput onResend={resend} resendAfter={90} locale="ne" />)
      expect(button()).toHaveTextContent("१:३० पछि फेरि पठाउनुहोस्")
      wait(31)
      expect(button()).toHaveTextContent("०:५९")
      fireEvent.click(button())
      expect(resend).not.toHaveBeenCalled()
      wait(60)
      type("999")
      await act(async () => void fireEvent.click(button()))
      expect(resend).toHaveBeenCalledTimes(1)
      expect(field()).toHaveValue("")
      expect(field()).toHaveFocus()
      expect(button()).toHaveTextContent("१:३०")
      expect(screen.getByRole("status")).toHaveTextContent("फेरि पठाइयो।")
    })
    it("can be tried again at once if it fails", async () => {
      const resend = jest.fn().mockRejectedValueOnce(new Error("no network"))
      render(<NepaliCodeInput onResend={resend} resendAfter={5} />)
      wait(6)
      await act(async () => void fireEvent.click(button()))
      expect(button()).toHaveTextContent(/^Send again$/)
      await act(async () => void fireEvent.click(button()))
      expect(resend).toHaveBeenCalledTimes(2)
      expect(button()).toHaveTextContent("Send again in 0:05")
    })
  })
})
