import { useState } from 'react';
import { View, Text, Pressable } from 'react-native';
import { Input } from '@/components/ui/Input';

interface EventNamePreviewProps {
  name: string;
  edited: boolean;
  onNameChange: (name: string) => void;
  onToggleEdit: (editing: boolean) => void;
}

export function EventNamePreview({ name, edited, onNameChange, onToggleEdit }: EventNamePreviewProps) {
  const [editing, setEditing] = useState(edited);

  const startEdit = () => {
    setEditing(true);
    onToggleEdit(true);
  };

  const finishEdit = () => {
    setEditing(false);
  };

  if (editing) {
    return (
      <View className="mb-4">
        <Input
          label="Race name"
          value={name}
          onChangeText={onNameChange}
          autoFocus
        />
        <Pressable onPress={finishEdit} className="mt-1">
          <Text className="text-caption text-accent font-semibold">Done editing</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <Pressable
      onPress={startEdit}
      className="bg-surface border border-border rounded-xl px-4 py-3.5 mb-4 flex-row items-center justify-between"
    >
      <View className="flex-1 mr-3">
        <Text className="text-caption text-text-tertiary uppercase tracking-wider mb-1">Race name</Text>
        <Text className="text-body text-text-primary font-semibold">{name}</Text>
      </View>
      <Text className="text-caption text-accent font-semibold">Edit</Text>
    </Pressable>
  );
}
