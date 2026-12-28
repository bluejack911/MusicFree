import { createContext, useContext, type ReactNode } from 'react';
import {
    Dimensions,
    PixelRatio,
    useWindowDimensions,
} from 'react-native';

import { isCarDisplayFor } from '@/hooks/useLayoutClass';

interface CarDisplayContextValue {
    active: boolean;
    /** 需要额外为左侧原车 Dock 留出的 dp；若系统窗口已扣除 Dock，则为 0 */
    leftDockInset: number;
}

const CarDisplayContext = createContext<CarDisplayContextValue>({
    active: false,
    leftDockInset: 0,
});

/** 统一识别车机横屏，并只在系统窗口未扣除 Dock 时预留 120 个物理像素。 */
export function CarDisplayProvider({ children }: { children: ReactNode }) {
    const { width, height } = useWindowDimensions();
    const screen = Dimensions.get('screen');
    const active = isCarDisplayFor(width, height, screen.width, screen.height);
    const dockWidth = 120 / PixelRatio.get();
    // 部分车机会把左侧 Dock 从 App window bounds 中扣掉；这种情况下不能再重复缩进。
    const systemAlreadyReservedDock =
        screen.width - width >= dockWidth * 0.75;
    const value = {
        active,
        leftDockInset: active && !systemAlreadyReservedDock ? dockWidth : 0,
    };

    return (
        <CarDisplayContext.Provider value={value}>
            {children}
        </CarDisplayContext.Provider>
    );
}

export function useCarDisplay(): boolean {
    return useContext(CarDisplayContext).active;
}

export function useCarLeftDockInset(): number {
    return useContext(CarDisplayContext).leftDockInset;
}
