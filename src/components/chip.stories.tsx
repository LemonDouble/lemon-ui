import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { Chip } from "./chip";

const meta = {
  title: "Form/Chip",
  component: Chip,
  args: { selected: false, children: "맑은" },
} satisfies Meta<typeof Chip>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: function Render() {
    const [selected, setSelected] = useState(["맑은"]);
    return (
      <div className="flex flex-wrap gap-2">
        {["높은", "낮은", "맑은", "부드러운", "허스키한"].map((name) => (
          <Chip
            key={name}
            selected={selected.includes(name)}
            onClick={() =>
              setSelected(selected.includes(name) ? selected.filter((item) => item !== name) : [...selected, name])
            }
          >
            {name}
          </Chip>
        ))}
      </div>
    );
  },
};

export const WithCount: Story = {
  name: "결과 수 (목록 필터)",
  render: () => (
    <div className="flex flex-wrap gap-2">
      <Chip selected count={4}>
        차분한
      </Chip>
      <Chip selected={false} count={2}>
        다정한
      </Chip>
      <Chip selected={false} count={1}>
        무심한
      </Chip>
      <Chip selected={false} count={0}>
        활발한
      </Chip>
    </div>
  ),
};
