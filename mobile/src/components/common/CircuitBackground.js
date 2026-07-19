import React from 'react';
import { View, StyleSheet, Dimensions } from 'react-native';

const { width, height } = Dimensions.get('window');

const CircuitBackground = () => {
  return (
    <View style={[StyleSheet.absoluteFillObject, styles.container]}>
      {/* Node 1 */}
      <View style={[styles.trace, { top: '10%', left: -20, width: width * 0.4 }]} />
      <View style={[styles.traceDiag, { top: '10%', left: width * 0.4 - 20, width: width * 0.2, transform: [{ rotate: '45deg' }] }]} />
      <View style={[styles.trace, { top: '10%' + (width * 0.2 * 0.707), left: width * 0.4 - 20 + (width * 0.2 * 0.707), width: width * 0.3 }]} />
      <View style={[styles.node, { top: '10%' + (width * 0.2 * 0.707) - 3, left: width * 0.4 - 20 + (width * 0.2 * 0.707) + width * 0.3 }]} />
      <View style={[styles.nodeInner, { top: '10%' + (width * 0.2 * 0.707) - 1, left: width * 0.4 - 20 + (width * 0.2 * 0.707) + width * 0.3 + 2 }]} />

      {/* Node 2 */}
      <View style={[styles.node, { top: '25%', left: '15%' }]} />
      <View style={[styles.trace, { top: '25%', left: '15%', width: width * 0.1 }]} />
      <View style={[styles.traceDiag, { top: '25%', left: '15%' + width * 0.1, width: width * 0.25, transform: [{ rotate: '-45deg' }] }]} />

      {/* Node 3 */}
      <View style={[styles.trace, { top: '45%', right: -10, width: width * 0.3 }]} />
      <View style={[styles.node, { top: '45%', right: width * 0.3 - 10 }]} />

      {/* Node 4 */}
      <View style={[styles.trace, { top: '65%', left: '5%', width: width * 0.2 }]} />
      <View style={[styles.traceDiag, { top: '65%', left: '5%' + width * 0.2, width: width * 0.15, transform: [{ rotate: '45deg' }] }]} />
      <View style={[styles.node, { top: '65%' + (width * 0.15 * 0.707) - 3, left: '5%' + width * 0.2 + (width * 0.15 * 0.707) }]} />
      
      {/* Node 5 */}
      <View style={[styles.node, { top: '80%', left: '60%' }]} />
      <View style={[styles.traceDiag, { top: '80%', left: '60%', width: width * 0.3, transform: [{ rotate: '-30deg' }] }]} />
      
      {/* Deep Background glow lines */}
      <View style={[styles.trace, { top: '35%', left: -50, width: width * 1.2, height: 2, opacity: 0.02 }]} />
      <View style={[styles.trace, { top: '55%', left: -50, width: width * 1.2, height: 3, opacity: 0.01 }]} />
      <View style={[styles.trace, { top: '75%', left: -50, width: width * 1.2, height: 1, opacity: 0.03 }]} />
      
      {/* Vertical traces */}
      <View style={[styles.trace, { top: -20, left: '20%', width: height * 0.3, transform: [{ rotate: '90deg' }] }]} />
      <View style={[styles.node, { top: height * 0.3 - 20, left: '20%' - 3 }]} />
      
      <View style={[styles.trace, { top: '60%', right: '15%', width: height * 0.4, transform: [{ rotate: '90deg' }] }]} />
      <View style={[styles.node, { top: '60%', right: '15%' - 3 }]} />
    </View>
  );
};

const traceColor = 'rgba(255, 45, 85, 0.08)';
const nodeColor = 'rgba(255, 45, 85, 0.15)';

const styles = StyleSheet.create({
  container: {
    overflow: 'hidden',
    backgroundColor: 'transparent',
  },
  trace: {
    position: 'absolute',
    height: 1,
    backgroundColor: traceColor,
  },
  traceDiag: {
    position: 'absolute',
    height: 1,
    backgroundColor: traceColor,
    transformOrigin: 'left',
  },
  node: {
    position: 'absolute',
    width: 8,
    height: 8,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: traceColor,
    backgroundColor: 'transparent',
  },
  nodeInner: {
    position: 'absolute',
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: nodeColor,
  },
});

export default CircuitBackground;
