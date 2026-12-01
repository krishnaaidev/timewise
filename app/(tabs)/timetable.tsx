import React, { useState } from 'react';
import { View, StyleSheet, SafeAreaView } from 'react-native';
import { useRouter } from 'expo-router';
import { useThemeStore } from '../../src/stores/useThemeStore';
import { useTimetableStore } from '../../src/stores/useTimetableStore';
import { useFocusStore } from '../../src/stores/useFocusStore';
import { Header } from '../../src/components/common/Header';
import { DayView } from '../../src/components/timetable/DayView';
import { WeekView } from '../../src/components/timetable/WeekView';
import { MonthView } from '../../src/components/timetable/MonthView';
import { HourlyView } from '../../src/components/timetable/HourlyView';
import { YearHeatmapView } from '../../src/components/timetable/YearHeatmapView';
import { AddSlotModal } from '../../src/components/modals/AddSlotModal';
import { ExceptionModal } from '../../src/components/modals/ExceptionModal';
import { EffectiveSlot } from '../../src/types/timetable';

export default function TimetableScreen() {
  const router = useRouter();
  const currentTheme = useThemeStore((s) => s.currentTheme);
  const viewMode = useTimetableStore((s) => s.viewMode);
  const startTimer = useFocusStore((s) => s.startTimer);

  const [addModalVisible, setAddModalVisible] = useState(false);
  const [exceptionModalVisible, setExceptionModalVisible] = useState(false);
  const [selectedSlotForException, setSelectedSlotForException] = useState<EffectiveSlot | null>(null);

  const handleOpenException = (slot: EffectiveSlot) => {
    setSelectedSlotForException(slot);
    setExceptionModalVisible(true);
  };

  const handleStartFocus = (slot: EffectiveSlot) => {
    startTimer(25 * 60, slot.subjectId);
    router.push('/(tabs)/focus');
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: currentTheme.colors.background }]}>
      <Header />

      <View style={styles.body}>
        {viewMode === 'day' && (
          <DayView
            onOpenAddModal={() => setAddModalVisible(true)}
            onOpenExceptionModal={handleOpenException}
            onStartFocus={handleStartFocus}
          />
        )}
        {viewMode === 'week' && <WeekView onSelectSlot={() => {}} />}
        {viewMode === 'month' && <MonthView />}
        {viewMode === 'hourly' && <HourlyView onOpenExceptionModal={handleOpenException} />}
        {viewMode === 'heatmap' && <YearHeatmapView />}
      </View>

      <AddSlotModal
        visible={addModalVisible}
        onClose={() => setAddModalVisible(false)}
      />

      <ExceptionModal
        visible={exceptionModalVisible}
        slot={selectedSlotForException}
        onClose={() => {
          setExceptionModalVisible(false);
          setSelectedSlotForException(null);
        }}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  body: {
    flex: 1,
  },
});
