import React, {useRef} from 'react';
import {
    Animated,
    Pressable,
    StyleSheet,
    Text,
    View
} from 'react-native';
import {WELLBEING_OPTIONS} from '../types/wellbeing';
import type {WellbeingLevel} from '../types/reading';
import {useAppTheme} from '../theme/ThemeContext';

interface Props {
    value: WellbeingLevel;
    onChange: (level: WellbeingLevel) => void;
}

function EmojiButton({
                         level,
                         emoji,
                         label,
                         selected,
                         onPress,
                     }: {
    level: WellbeingLevel;
    emoji: string;
    label: string;
    selected: boolean;
    onPress: (level: WellbeingLevel) => void;
}) {
    const {colors} = useAppTheme();
    const scale = useRef(new Animated.Value(1)).current;

    const handlePressIn = () => {
        Animated.spring(scale, {
            toValue: 0.9,
            useNativeDriver: true,
            speed: 35,
            bounciness: 6,
        }).start();
    };

    const handlePressOut = () => {
        Animated.spring(scale, {
            toValue: selected ? 1.08 : 1,
            useNativeDriver: true,
            speed: 25,
            bounciness: 10,
        }).start();
    };

    return (
        <Animated.View style={{transform: [{scale}], flex: 1}}>
            <Pressable
                onPress={() => onPress(level)}
                onPressIn={handlePressIn}
                onPressOut={handlePressOut}
                style={[
                    styles.item,
                    {
                        backgroundColor: selected ? colors.accentSoft : colors.cardAlt,
                        borderColor: selected ? colors.accent : colors.border,
                    },
                ]}
            >
                <Text style={styles.emoji}>{emoji}</Text>
                <Text
                    numberOfLines={1}
                    style={[
                        styles.label,
                        {color: selected ? colors.accent : colors.muted},
                    ]}
                >
                    {label}
                </Text>
            </Pressable>
        </Animated.View>
    );
}

export function WellbeingSelector({value, onChange}: Props) {
    return (
        <View style={styles.row}>
            {WELLBEING_OPTIONS.map((opt) => (
                <EmojiButton
                    key={opt.level}
                    level={opt.level}
                    emoji={opt.emoji}
                    label={opt.label}
                    selected={value === opt.level}
                    onPress={onChange}
                />
            ))}
        </View>
    );
}

const styles = StyleSheet.create({
    row: {
        flexDirection: 'row',
        gap: 6,
    },
    item: {
        borderWidth: 1,
        borderRadius: 12,
        paddingVertical: 8,
        paddingHorizontal: 4,
        alignItems: 'center',
        justifyContent: 'center',
        gap: 2,
    },
    emoji: {
        fontSize: 22,
    },
    label: {
        fontSize: 10,
        fontWeight: '600',
    },
});