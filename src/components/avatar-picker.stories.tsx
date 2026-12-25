import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { AvatarPicker } from "./avatar-picker";
import { Button } from "./button";
import { Modal } from "./dialog";
import { Label } from "./form";

const meta = {
  title: "Form/AvatarPicker",
  component: AvatarPicker,
  args: { id: "avatar", value: null, onChange: () => {}, description: "올리지 않으면 기본 아이콘을 씁니다." },
} satisfies Meta<typeof AvatarPicker>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: function Render(args) {
    const [value, setValue] = useState<Blob | string | null>(null);
    return (
      <>
        <Label htmlFor="avatar">이미지</Label>
        <AvatarPicker {...args} value={value} onChange={setValue} />
      </>
    );
  },
};

export const InModal: Story = {
  name: "Modal 안에서 바꾸기",
  render: function Render(args) {
    const [open, setOpen] = useState(false);
    const [value, setValue] = useState<Blob | string | null>("images/lemon-avatar.webp");
    return (
      <>
        <Button onClick={() => setOpen(true)}>정보 바꾸기</Button>
        {open && (
          <Modal title="정보 바꾸기" onClose={() => setOpen(false)}>
            <Label htmlFor="avatar">이미지</Label>
            <AvatarPicker {...args} value={value} onChange={setValue} />
          </Modal>
        )}
      </>
    );
  },
};
