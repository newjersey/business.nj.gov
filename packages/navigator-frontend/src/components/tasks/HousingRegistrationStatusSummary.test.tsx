import { generateUserData } from "@businessnjgov/shared";
import { render, screen, within } from "@testing-library/react";
import { HousingRegistrationStatusSummary } from "@/components/tasks/HousingRegistrationStatusSummary";
import { generateTask } from "@/test/factories";
import { WithStatefulUserData } from "@/test/mock/withStatefulUserData";

describe("<HousingRegistrationStatusSummary />", () => {
  const renderSummary = (params: { status?: string; date?: string }): void => {
    render(
      <WithStatefulUserData initialUserData={generateUserData({})}>
        <HousingRegistrationStatusSummary
          task={generateTask({})}
          address={{ address1: "123 street", municipalityName: "Town Name" }}
          onEdit={jest.fn()}
          summary={{
            lookupStatus: "SUCCESSFUL",
            registrations: [
              {
                date: params.date ?? "2026-01-15",
                propertyInterestType: 1,
                id: "id-0",
                status: params.status ?? "Approved",
                buildingCount: 3,
              },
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
    renderSummary({ status: "Approved" });
    expect(getStatusIcon().innerHTML).toContain("#check_circle");
  });

  it("shows a cancel icon for a cancelled registration", () => {
    renderSummary({ status: "Cancelled" });
    expect(getStatusIcon().innerHTML).toContain("#cancel");
  });

  it("shows a help icon for an unrecognized status", () => {
    renderSummary({ status: "UNRECOGNIZED STATUS" });
    expect(getStatusIcon().innerHTML).toContain("#help");
  });

  it.each([
    { date: "2026-01-04T12:00:00Z", displayedDate: "January 4, 2026" },
    { date: "2026-12-21T12:00:00Z", displayedDate: "December 21, 2026" },
  ])("shows $displayedDate as the application date", ({ date, displayedDate }) => {
    renderSummary({ date });

    expect(screen.getByTestId("registration-0-date")).toHaveTextContent(displayedDate);
  });
});
