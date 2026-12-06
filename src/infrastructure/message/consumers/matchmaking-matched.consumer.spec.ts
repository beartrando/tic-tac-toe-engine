import MatchmakingMatchedConsumer from "./matchmaking-matched.consumer";
import * as battleProto from "../../../contracts/proto/battle";
import type BattleService from "../../battle/service";

jest.mock("@shared/logger", () => ({__esModule: true, default: {log: jest.fn(), info: jest.fn(), warn: jest.fn(), error: jest.fn()}}));
jest.mock("../../grpc/mappers/battle.proto.mapper", () => ({
    __esModule: true,
    default: {toDomain: (battle: {id: string}) => ({id: battle.id})},
}));

describe("MatchmakingMatchedConsumer", () => {
    test("создаёт бои пачки по порядку, ошибка одного не мешает остальным", async () => {
        const calls: string[] = [];
        const create = jest.fn(async (battle: {id: string}) => {
            calls.push(battle.id);
            if (battle.id === "b2") {
                throw new Error("boom");
            }
        });

        const consumer = new MatchmakingMatchedConsumer({create} as unknown as BattleService);

        await consumer.execute("topic", 0, [
            battleProto.BattleObject.create({id: "b1"}),
            battleProto.BattleObject.create({id: "b2"}),
            battleProto.BattleObject.create({id: ""}),
            battleProto.BattleObject.create({id: "b4"}),
        ]);

        expect(calls).toEqual(["b1", "b2", "b4"]);
    });
});
