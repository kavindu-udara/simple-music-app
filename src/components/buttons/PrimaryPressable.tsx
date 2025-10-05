import { Appearance, ColorSchemeName, Pressable, StyleSheet, Text, View } from 'react-native'
import React, { ReactNode } from 'react'

const PrimaryPressable = ({children, onPress, disabled = false} : {children : ReactNode, onPress? : () => void , disabled? : boolean}) => {

    const colorScheme : ColorSchemeName = Appearance.getColorScheme();
    const styles = createStyles(colorScheme);

  return (
    <Pressable style={styles.pressable} onPress={onPress} disabled={disabled}>
        {children}
    </Pressable>
  )
}

export default PrimaryPressable

const createStyles = (colorScheme : ColorSchemeName) => {
    return StyleSheet.create({
    pressable : {
        backgroundColor : colorScheme == "dark" ? "#fff" : "#000",
        width: "100%",
        paddingVertical: 12,
        alignItems: "center",
        borderRadius: 10,
    }
})
}
