import { generateUserData } from "@businessnjgov/shared";
import {
  type ElevatorSafetyRegistration,
  generateElevatorSafetyRegistration,
  generateElevatorSafetyRegistrationSummary,
} from "@businessnjgov/shared/elevatorSafety";
import { render, screen, within } from "@testing-library/react";
import { ElevatorRegistrationStatusSummary } from "@/components/tasks/ElevatorRegistrationStatusSummary";
import { generateTask } from "@/test/factories";
import { WithStatefulUserData } from "@/test/mock/withStatefulUserData";

describe("<ElevatorRegistrationStatusSummary />", () => {
  const renderSummary = (registration: Partial<ElevatorSafetyRegistration>): void => {
    render(
      <WithStatefulUserData initialUserData={generateUserData({})}>
        <ElevatorRegistrationStatusSummary
          task={generateTask({})}
          address={{ address1: "123 street", municipalityName: "Town Name" }}
          onEdit={jest.fn()}
          summary={generateElevatorSafetyRegistrationSummary({
            registrations: [generateElevatorSafetyRegistration(registration)],
          })}
        />
      </WithStatefulUserData>,
    );
  };

  const getStatusIcon = (): HTMLElement => {
    return within(screen.getByTestId("registration-0")).getByRole("img", { hidden: true });
  };

  it("shows a check icon for an approved registration", () => {
    renderSummary({ status: "Approved" });
    expect(getStatusIcon().innerHTML).toContain("#check_circle");
  });

  it("shows a cancel icon for a rejected registration", () => {
    renderSummary({ status: "Rejected" });
    expect(getStatusIcon().innerHTML).toContain("#cancel");
  });

  it("shows a do not disturb icon for a cancelled registration", () => {
    renderSummary({ status: "Cancelled" });
    expect(getStatusIcon().innerHTML).toContain("#do_not_disturb");
  });

  it("shows a help icon for an unrecognized status", () => {
    renderSummary({ status: "UNRECOGNIZED STATUS" });
    expect(getStatusIcon().innerHTML).toContain("#help");
  });

  it.each([
    { dateStarted: "2026-01-04T12:00:00Z", displayedDate: "January 4, 2026" },
    { dateStarted: "2026-12-21T12:00:00Z", displayedDate: "December 21, 2026" },
  ])("shows $displayedDate as the application date", ({ dateStarted, displayedDate }) => {
    renderSummary({ dateStarted });

    expect(screen.getByTestId("registration-0-date")).toHaveTextContent(displayedDate);
  });
});
