"use client";

import { useMemo, useState } from "react";
import { useParams } from "next/navigation";
import {
  ReactFlow,
  Background,
  Controls,
  type Node,
  type Edge,
  type NodeChange,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import { useNovelStore } from "@/stores/useNovelStore";

export default function CharactersRelationshipPage() {
  const { novelId } = useParams<{ novelId: string }>();
  const allCharacters = useNovelStore((s) => s.characters);
  const allRelationships = useNovelStore((s) => s.relationships);
  const updateCharacterPosition = useNovelStore(
    (s) => s.updateCharacterPosition
  );

  const characters = useMemo(
    () => allCharacters.filter((c) => c.novelId === novelId),
    [allCharacters, novelId]
  );
  const relationships = useMemo(
    () => allRelationships.filter((r) => r.novelId === novelId),
    [allRelationships, novelId]
  );

  const [selectedId, setSelectedId] = useState<string>(characters[0]?.id ?? "");
  const selectedChar =
    characters.find((c) => c.id === selectedId) ?? characters[0];

  const nodes: Node[] = useMemo(
    () =>
      characters.map((c) => ({
        id: c.id,
        position: { x: c.x, y: c.y },
        data: {
          label: (
            <div className="min-w-[175px] rounded-2xl border-2 border-[#1B365D] bg-white p-3 text-left text-[#1B365D] shadow-[4px_4px_0_#B5DDFB]">
              <div className="mb-1 flex items-center justify-between gap-2">
                <strong className="text-sm">{c.name}</strong>
                <span
                  className="rounded-full border border-[#1B365D] px-2 py-0.5 text-[10px] font-bold text-white"
                  style={{ backgroundColor: c.badgeColor }}
                >
                  {c.ageLabel}
                </span>
              </div>
              <div className="text-[11px] text-[#526D8F]">{c.role}</div>
            </div>
          ),
        },
        style: {
          background: "transparent",
          border: "none",
          padding: 0,
        },
      })),
    [characters]
  );

  const edges: Edge[] = useMemo(
    () =>
      relationships.map((r) => ({
        id: r.id,
        source: r.sourceId,
        target: r.targetId,
        label: r.label,
        animated: Boolean(r.isDashed),
        style: { stroke: r.color, strokeWidth: 3 },
        labelStyle: {
          fill: "#1B365D",
          fontWeight: 700,
          fontSize: 12,
        },
        labelBgStyle: {
          fill: "#FFFFFF",
          stroke: "#1B365D",
          strokeWidth: 1.4,
        },
        labelBgPadding: [8, 4] as [number, number],
        labelBgBorderRadius: 10,
      })),
    [relationships]
  );

  const handleNodesChange = (changes: NodeChange[]) => {
    for (const ch of changes) {
      if (ch.type === "position" && ch.position) {
        updateCharacterPosition(ch.id, ch.position.x, ch.position.y);
      }
    }
  };

  return (
    <div className="mx-auto max-w-6xl space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold">
            ตัวละคร &amp; แผนผังความสัมพันธ์
          </h1>
          <p className="text-xs text-[var(--ink-muted)]">
            ลากการ์ดตัวละครเพื่อจัดผังได้อิสระ และคลิกที่ตัวละครเพื่อดูโปรไฟล์ด้านขวา
          </p>
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-[1.6fr_0.9fr]">
        {/* React Flow Canvas */}
        <div className="cartoon-card h-[540px] overflow-hidden p-0">
          <ReactFlow
            nodes={nodes}
            edges={edges}
            onNodesChange={handleNodesChange}
            onNodeClick={(_, node) => setSelectedId(node.id)}
            fitView
          >
            <Background color="#B5DDFB" gap={22} />
            <Controls />
          </ReactFlow>
        </div>

        {/* Character Inspector */}
        <aside className="cartoon-card p-5">
          {selectedChar ? (
            <div className="space-y-4">
              <div>
                <span className="text-xs font-semibold text-[var(--ink-muted)]">
                  โปรไฟล์ตัวละครที่เลือก
                </span>
                <h2 className="font-display text-2xl font-bold">
                  {selectedChar.name}
                </h2>
                <p className="text-xs font-semibold text-[var(--primary)]">
                  {selectedChar.role} • {selectedChar.ageLabel}
                </p>
              </div>

              <div className="rounded-2xl border-2 border-[var(--ink)] bg-[var(--bg-canvas)] p-3.5 text-sm">
                <span className="mb-1 block text-xs font-bold text-[var(--ink-muted)]">
                  คำพูดติดปาก
                </span>
                &quot;{selectedChar.catchphrase}&quot;
              </div>

              <div>
                <h3 className="mb-1 text-xs font-bold text-[var(--ink-muted)]">
                  นิสัยและจุดเด่น
                </h3>
                <p className="text-sm">{selectedChar.personality}</p>
              </div>

              <div>
                <h3 className="mb-1 text-xs font-bold text-[var(--ink-muted)]">
                  ปมในอดีต / ความลับ
                </h3>
                <p className="text-sm">{selectedChar.backstory}</p>
              </div>
            </div>
          ) : (
            <p className="text-sm text-[var(--ink-muted)]">
              ยังไม่มีตัวละครในเรื่องนี้
            </p>
          )}
        </aside>
      </div>
    </div>
  );
}
