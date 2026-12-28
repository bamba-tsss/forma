import { requestWidgetUpdate } from 'react-native-android-widget';
import { FormaWidget, WIDGET_NAME } from './FormaWidget';
import { widgetView } from './state';

/** Redraw the widget(s) with what is in the database now. Never throws: a widget must not break the app. */
export async function refreshWidget(): Promise<void> {
  try {
    const view = await widgetView();
    await requestWidgetUpdate({
      widgetName: WIDGET_NAME,
      renderWidget: ({ width, height, screenInfo }) => <FormaWidget view={view} width={width} height={height} fontScale={screenInfo.fontScale} />,
    });
  } catch {
    // no widget on the home screen, or the database is busy: the next change redraws it
  }
}
