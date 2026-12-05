import React from 'react';
import { View, Text, Pressable } from 'react-native';
type Props = { children: React.ReactNode };
type State = { failed: boolean };
export class AppErrorBoundary extends React.Component<Props, State> {
  state: State = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch(error: Error) {
    console.error('App boundary:', error);
  }
  render() {
    if (this.state.failed)
      return (
        <View
          style={{
            flex: 1,
            justifyContent: 'center',
            alignItems: 'center',
            padding: 24,
          }}
        >
          <Text>Something went wrong.</Text>
          <Pressable onPress={() => this.setState({ failed: false })}>
            <Text style={{ marginTop: 12, color: '#2563eb' }}>Try again</Text>
          </Pressable>
        </View>
      );
    return this.props.children;
  }
}
