import ProfileId from "../../profile/value-objects/profile-id.vo";
import BattlePlayerIds from "./battle-player-ids.vo";

/** profileId.value → согласие на старт (ключ — строка: VO сравниваются по значению, а не по ссылке) */
export type BattlePlayerApprovalsProps = Map<string, boolean>;

export class BattlePlayerApprovals {
    constructor(
        private readonly approvals: BattlePlayerApprovalsProps,
    ) {
    }

    approve(profileId: ProfileId): BattlePlayerApprovals {
        if (this.approvals.has(profileId.value)) {
            this.approvals.set(profileId.value, true);
        }

        return this;
    }

    isApproved(profileId: ProfileId): boolean {
        return this.approvals.get(profileId.value) ?? false;
    }

    static empty(playerIds: BattlePlayerIds): BattlePlayerApprovals {
        return new BattlePlayerApprovals(
            new Map(
                playerIds.value.map((profileId: ProfileId) => [profileId.value, false]),
            ),
        );
    }

}

export default BattlePlayerApprovals;
