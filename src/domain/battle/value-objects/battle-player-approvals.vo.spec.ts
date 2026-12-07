import BattlePlayerApprovals from "./battle-player-approvals.vo";
import BattlePlayerIds from "./battle-player-ids.vo";
import ProfileId from "../../profile/value-objects/profile-id.vo";

describe("BattlePlayerApprovals", () => {
    const approvals = () => BattlePlayerApprovals.empty(
        new BattlePlayerIds([new ProfileId("p1"), new ProfileId("p2")]),
    );

    test("по умолчанию никто не согласился", () => {
        const a = approvals();

        expect(a.isApproved(new ProfileId("p1"))).toBe(false);
        expect(a.isApproved(new ProfileId("p2"))).toBe(false);
    });

    test("согласие и проверка другими экземплярами ProfileId — сравнение по значению", () => {
        const a = approvals().approve(new ProfileId("p1"));

        expect(a.isApproved(new ProfileId("p1"))).toBe(true);
        expect(a.isApproved(new ProfileId("p2"))).toBe(false);
    });

    test("чужой профиль не добавляется в согласия", () => {
        const a = approvals().approve(new ProfileId("stranger"));

        expect(a.isApproved(new ProfileId("stranger"))).toBe(false);
    });
});
