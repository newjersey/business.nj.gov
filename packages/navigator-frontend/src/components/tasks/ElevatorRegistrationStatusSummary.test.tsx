import { generateUserData } from "@businessnjgov/shared";
import {
  generateElevatorSafetyRegistration,
  generateElevatorSafetyRegistrationSummary,
} from "@businessnjgov/shared/elevatorSafety";
import { render, screen, within } from "@testing-library/react";
import { ElevatorRegistrationStatusSummary } from "@/components/tasks/ElevatorRegistrationStatusSummary";
import { generateTask } from "@/test/factories";
import { WithStatefulUserData } from "@/test/mock/withStatefulUserData";

describe("<ElevatorRegistrationStatusSummary />", () => {
  const renderSummaryWithStatus = (status: string): void => {
    render(
      <WithStatefulUserData initialUserData={generateUserData({})}>
        <ElevatorRegistrationStatusSummary
          task={generateTask({})}
          address={{ address1: "123 street", municipalityName: "Town Name" }}
          onEdit={jest.fn()}
          summary={generateElevatorSafetyRegistrationSummary({
            registrations: [generateElevatorSafetyRegistration({ status })],
          })}
        />
      </WithStatefulUserData>,
    );
  };

  const getStatusIcon = (): HTMLElement => {
    return within(screen.getByTestId("registration-0")).getByRole("img", { hidden: true });
  };

  it("shows a check icon for an approved registration", () => {
    renderSummaryWithStatus("Approved");
    expect(getStatusIcon().innerHTML).toContain("#check_circle");
  });

  it("shows a cancel icon for a rejected registration", () => {
    renderSummaryWithStatus("Rejected");
    expect(getStatusIcon().innerHTML).toContain("#cancel");
  });

  it("shows a do not disturb icon for a cancelled registration", () => {
    renderSummaryWithStatus("Cancelled");
    expect(getStatusIcon().innerHTML).toContain("#do_not_disturb");
  });

  it("shows a help icon for an unrecognized status", () => {
    renderSummaryWithStatus("UNRECOGNIZED STATUS");
    expect(getStatusIcon().innerHTML).toContain("#help");
  });
});
