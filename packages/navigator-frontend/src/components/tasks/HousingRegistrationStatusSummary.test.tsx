import { generateUserData } from "@businessnjgov/shared";
import { render, screen, within } from "@testing-library/react";
import { HousingRegistrationStatusSummary } from "@/components/tasks/HousingRegistrationStatusSummary";
import { generateTask } from "@/test/factories";
import { WithStatefulUserData } from "@/test/mock/withStatefulUserData";

describe("<HousingRegistrationStatusSummary />", () => {
  const renderSummaryWithStatus = (status: string): void => {
    render(
      <WithStatefulUserData initialUserData={generateUserData({})}>
        <HousingRegistrationStatusSummary
          task={generateTask({})}
          address={{ address1: "123 street", municipalityName: "Town Name" }}
          onEdit={jest.fn()}
          summary={{
            lookupStatus: "SUCCESSFUL",
            registrations: [
              { date: "2026-01-15", propertyInterestType: 1, id: "id-0", status, buildingCount: 3 },
            ],
          }}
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

  it("shows a cancel icon for a cancelled registration", () => {
    renderSummaryWithStatus("Cancelled");
    expect(getStatusIcon().innerHTML).toContain("#cancel");
  });

  it("shows a help icon for an unrecognized status", () => {
    renderSummaryWithStatus("UNRECOGNIZED STATUS");
    expect(getStatusIcon().innerHTML).toContain("#help");
  });
});
