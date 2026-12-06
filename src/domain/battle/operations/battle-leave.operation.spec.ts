import BattleLeaveOperation from "./battle-leave.operation";
import BattleEntity from "../battle.entity";
import BattleId from "../value-objects/battle-id.vo";
import BattlePlayerIds from "../value-objects/battle-player-ids.vo";
import BattleStatus from "../value-objects/battle-status.vo";
import BattleStatusEnum from "../enums/battle-status.enum";
import BattleLeave from "../value-objects/battle-leave.vo";
import BattleBoard from "../value-objects/battle-board.vo";
import BattleCellValueEnum from "../enums/battle-cell-value.enum";
import ProfileId from "../../profile/value-objects/profile-id.vo";

const X = BattleCellValueEnum.X;
const E = BattleCellValueEnum.EMPTY;

const p1 = new ProfileId("p1");
const p2 = new ProfileId("p2");
const battleId = new BattleId("b1");

const battle = (status: BattleStatusEnum, board?: BattleBoard): BattleEntity =>
    BattleEntity.create({
        id: battleId,
        playerIds: new BattlePlayerIds([p1, p2]),
        status: new BattleStatus(status),
        board,
    });

const leave = (profileId: ProfileId) => BattleLeave.create({battleId, profileId});

describe("BattleLeaveOperation", () => {
    const operation = new BattleLeaveOperation();

    it.each([
        BattleStatusEnum.Created,
        BattleStatusEnum.Matched,
        BattleStatusEnum.Ready,
    ])("до старта (%s) бой отменяется без победителя", (status) => {
        const result = operation.execute(battle(status), leave(p2));

        expect(result.status.value).toBe(BattleStatusEnum.Cancelled);
        expect(result.winnerId).toBeNull();
    });

    it.each([
        ["первый игрок", p1, p2],
        ["второй игрок", p2, p1],
    ])("во время игры выходит %s — победа сопернику", (_, leaver, winner) => {
        const result = operation.execute(battle(BattleStatusEnum.Started), leave(leaver));

        expect(result.status.value).toBe(BattleStatusEnum.Finished);
        expect(result.winnerId?.equals(winner)).toBe(true);
    });

    it("вышедший — тот, кто прислал leave, а не тот, чей ход", () => {
        // один ход сделан — сейчас ход p2, выходит p1
        const board = new BattleBoard([X, E, E, E, E, E, E, E, E]);
        const result = operation.execute(battle(BattleStatusEnum.Started, board), leave(p1));

        expect(result.winnerId?.equals(p2)).toBe(true);
    });

    it("чужой профиль — ошибка, бой не меняется", () => {
        const entity = battle(BattleStatusEnum.Started);

        expect(() => operation.execute(entity, leave(new ProfileId("stranger"))))
            .toThrow("Player does not belong to battle");
        expect(entity.status.value).toBe(BattleStatusEnum.Started);
    });
});
