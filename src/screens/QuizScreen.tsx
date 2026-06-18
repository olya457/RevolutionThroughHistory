import React, {useState} from 'react';
import {Image, Modal, Pressable, StyleSheet, Text, View} from 'react-native';
import {FadeInView} from '../components/AnimatedView';
import {ProgressBar, StatTile} from '../components/Controls';
import {PrimaryButton} from '../components/PrimaryButton';
import {Screen} from '../components/Screen';
import {visualAssets} from '../data/visualRegistry';
import {knowledgePrompts} from '../data/knowledgePrompts';
import {colors, radii} from '../theme';
import type {JourneyState} from '../types';

type QuizMode = 'intro' | 'question' | 'complete';

type Props = {
  journey: JourneyState;
  onComplete: (score: number) => void;
};

export function QuizScreen({journey, onComplete}: Props) {
  const [mode, setMode] = useState<QuizMode>('intro');
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState<string | null>(null);
  const [score, setScore] = useState(0);
  const [exitVisible, setExitVisible] = useState(false);

  const question = knowledgePrompts[index];
  const last = index === knowledgePrompts.length - 1;
  const progress = Math.round(((index + 1) / knowledgePrompts.length) * 100);
  const bestPercent = Math.round(
    (journey.quizBestScore / knowledgePrompts.length) * 100,
  );

  function start() {
    setIndex(0);
    setSelected(null);
    setScore(0);
    setMode('question');
  }

  function chooseAnswer(answer: string) {
    if (selected) {
      return;
    }

    setSelected(answer);

    if (answer === question.correctAnswer) {
      setScore(value => value + 1);
    }
  }

  function continueQuiz() {
    if (!selected) {
      return;
    }

    if (last) {
      const finalScore =
        selected === question.correctAnswer ? score : Math.max(score, 0);
      onComplete(finalScore);
      setMode('complete');
      return;
    }

    setIndex(value => value + 1);
    setSelected(null);
  }

  function confirmExit() {
    setExitVisible(false);
    setMode('intro');
    setIndex(0);
    setSelected(null);
    setScore(0);
  }

  if (mode === 'intro') {
    return (
      <Screen scroll={false} contentStyle={styles.screenContent}>
        <FadeInView style={[styles.intro, styles.contentOffset]}>
          <Image
            source={visualAssets.quizStart}
            resizeMode="cover"
            style={styles.introImage}
          />
          <Text style={styles.introTitle}>Revolution Quiz Lab</Text>
          <Text style={styles.introText}>
            Answer short route-based questions and keep your best result.
          </Text>
          <View style={styles.statRow}>
            <StatTile
              label="Best"
              value={`${bestPercent}%`}
              tone={bestPercent > 0 ? 'success' : 'default'}
            />
            <StatTile label="Attempts" value={journey.quizAttempts} />
            <StatTile
              label="Last"
              value={`${Math.round(
                (journey.quizLastScore / knowledgePrompts.length) * 100,
              )}%`}
              tone="warm"
            />
          </View>
          <PrimaryButton
            title="Start Quiz"
            onPress={start}
            style={styles.fullButton}
          />
        </FadeInView>
      </Screen>
    );
  }

  if (mode === 'complete') {
    const percent = Math.round((score / knowledgePrompts.length) * 100);

    return (
      <Screen scroll={false} contentStyle={styles.screenContent}>
        <FadeInView style={[styles.complete, styles.contentOffset]}>
          <Image
            source={visualAssets.quizResult}
            resizeMode="cover"
            style={styles.completeImage}
          />
          <Text style={styles.introTitle}>Quiz Complete</Text>
          <Text style={styles.introText}>
            Score: {score} of {knowledgePrompts.length} ({percent}%)
          </Text>
          <ProgressBar value={percent} />
          <PrimaryButton
            title="Restart Quiz"
            onPress={start}
            style={styles.fullButton}
          />
        </FadeInView>
      </Screen>
    );
  }

  return (
    <Screen scroll={false} contentStyle={styles.screenContent}>
      <View style={[styles.questionContent, styles.contentOffset]}>
        <View style={styles.quizTop}>
          <Text style={styles.progressText}>
            Question {index + 1} of {knowledgePrompts.length}
          </Text>
          <Pressable
            onPress={() => setExitVisible(true)}
            style={styles.exitButton}>
            <Text style={styles.exitText}>Exit</Text>
          </Pressable>
        </View>
        <ProgressBar value={progress} />
        <FadeInView key={question.id} distance={18}>
          <Text style={styles.topic}>{question.topic}</Text>
          <Text style={styles.question}>{question.question}</Text>
          <View style={styles.answers}>
            {question.answers.map(answer => {
              const active = selected === answer;
              const showResult = selected !== null;
              const correct = answer === question.correctAnswer;
              const wrong = active && showResult && !correct;

              return (
                <Pressable
                  key={answer}
                  disabled={showResult}
                  onPress={() => chooseAnswer(answer)}
                  style={({pressed}) => [
                    styles.answer,
                    active && styles.answerActive,
                    showResult && correct && styles.answerCorrect,
                    wrong && styles.answerWrong,
                    pressed && styles.pressed,
                  ]}>
                  <Text style={styles.answerText}>{answer}</Text>
                </Pressable>
              );
            })}
          </View>
          {selected ? (
            <View style={styles.explanation}>
              <Text style={styles.explanationTitle}>
                {selected === question.correctAnswer ? 'Correct' : 'Answer'}
              </Text>
              <Text style={styles.explanationText}>
                {question.explanation}
              </Text>
            </View>
          ) : null}
          {selected ? (
            <PrimaryButton
              title={last ? 'Finish Quiz' : 'Next Question'}
              onPress={continueQuiz}
              style={styles.nextButton}
            />
          ) : null}
        </FadeInView>
        <Modal visible={exitVisible} transparent animationType="fade">
          <View style={styles.modalRoot}>
            <View style={styles.modalCard}>
              <Text style={styles.modalTitle}>Exit Quiz?</Text>
              <Text style={styles.modalText}>
                Current quiz progress will reset.
              </Text>
              <View style={styles.modalActions}>
                <PrimaryButton
                  title="Cancel"
                  variant="soft"
                  onPress={() => setExitVisible(false)}
                  style={styles.modalButton}
                />
                <PrimaryButton
                  title="Exit"
                  onPress={confirmExit}
                  style={styles.modalButton}
                />
              </View>
            </View>
          </View>
        </Modal>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  screenContent: {
    flex: 1,
  },
  contentOffset: {
    transform: [{translateY: 20}],
  },
  intro: {
    flex: 1,
    justifyContent: 'center',
    paddingBottom: 22,
    gap: 18,
  },
  introImage: {
    width: '82%',
    maxWidth: 292,
    alignSelf: 'center',
    aspectRatio: 1,
    borderRadius: radii.md,
    backgroundColor: colors.panel,
  },
  introTitle: {
    color: colors.text,
    fontSize: 22,
    lineHeight: 29,
    fontWeight: '800',
  },
  introText: {
    color: colors.textMuted,
    fontSize: 16,
    lineHeight: 25,
    maxWidth: 330,
  },
  statRow: {
    flexDirection: 'row',
    gap: 8,
  },
  fullButton: {
    marginTop: 12,
  },
  complete: {
    flex: 1,
    justifyContent: 'center',
    paddingBottom: 22,
    gap: 18,
  },
  completeImage: {
    width: '82%',
    maxWidth: 292,
    alignSelf: 'center',
    aspectRatio: 1,
    borderRadius: radii.md,
    backgroundColor: colors.panel,
  },
  questionContent: {
    flex: 1,
    paddingTop: 34,
    gap: 14,
  },
  quizTop: {
    minHeight: 46,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  progressText: {
    color: colors.textMuted,
    fontSize: 13,
    lineHeight: 18,
    fontWeight: '700',
  },
  exitButton: {
    minWidth: 52,
    minHeight: 34,
    borderRadius: radii.sm,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  exitText: {
    color: colors.textMuted,
    fontSize: 13,
    lineHeight: 18,
    fontWeight: '700',
  },
  topic: {
    color: colors.primary,
    fontSize: 12,
    lineHeight: 16,
    fontWeight: '800',
    marginBottom: 8,
  },
  question: {
    color: colors.text,
    fontSize: 21,
    lineHeight: 28,
    fontWeight: '800',
    marginBottom: 14,
  },
  answers: {
    gap: 10,
  },
  answer: {
    minHeight: 46,
    borderRadius: radii.sm,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.panelSoft,
    justifyContent: 'center',
    paddingHorizontal: 15,
  },
  answerActive: {
    borderColor: colors.borderActive,
  },
  answerCorrect: {
    borderColor: colors.green,
    backgroundColor: 'rgba(85, 199, 122, 0.16)',
  },
  answerWrong: {
    borderColor: colors.red,
    backgroundColor: 'rgba(217, 98, 98, 0.18)',
  },
  answerText: {
    color: colors.text,
    fontSize: 15,
    lineHeight: 20,
    fontWeight: '700',
  },
  explanation: {
    borderRadius: radii.sm,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.panelSoft,
    padding: 13,
    gap: 4,
    marginTop: 12,
  },
  explanationTitle: {
    color: colors.primary,
    fontSize: 12,
    lineHeight: 16,
    fontWeight: '800',
  },
  explanationText: {
    color: colors.textMuted,
    fontSize: 14,
    lineHeight: 21,
  },
  nextButton: {
    marginTop: 14,
  },
  pressed: {
    opacity: 0.72,
  },
  modalRoot: {
    flex: 1,
    backgroundColor: 'rgba(4, 5, 6, 0.78)',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 38,
  },
  modalCard: {
    width: '100%',
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.panelSoft,
    padding: 22,
    gap: 14,
  },
  modalTitle: {
    color: colors.text,
    fontSize: 20,
    lineHeight: 26,
    fontWeight: '800',
  },
  modalText: {
    color: colors.textMuted,
    fontSize: 15,
    lineHeight: 22,
  },
  modalActions: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 6,
  },
  modalButton: {
    flex: 1,
  },
});
