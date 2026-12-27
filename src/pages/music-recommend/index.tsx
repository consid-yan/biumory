import React, { useCallback, useEffect, useRef, useState } from "react";

import { addToast, Spinner, Tab, Tabs } from "@heroui/react";
import { RiPlayFill } from "@remixicon/react";

import AsyncButton from "@/components/async-button";
import ScrollContainer, { type ScrollRefObject } from "@/components/scroll-container";
import { getMusicComprehensiveWebRank, type Data as MusicItem } from "@/service/music-comprehensive-web-rank";
import { getRegionFeedRcmd, type Archive } from "@/service/web-interface-region-feed-rcmd";
import { useModalStore } from "@/store/modal";
import { usePlayList } from "@/store/play-list";
import { useSettings } from "@/store/settings";
import { tauriAdapter } from "@/utils/tauri-adapter";

import type { RecommendItem } from "./types";

import MusicRecommendGridList from "./grid-list";
import MusicRecommendList from "./list";
import NewMusicTop from "./new-music-top";

const PAGE_SIZE = 20;
const REGION_PAGE_SIZE = 15;
const REGION_WEB_LOCATION = "333.40138";

type RecommendTabKey = "music" | "guichu" | "pop";

interface RecommendTabState {
  list: RecommendItem[];
  page: number;
  hasMore: boolean;
  initialLoading: boolean;
  loadingMore: boolean;
  error: string | null;
}

type RecommendTabStateMap = Record<RecommendTabKey, RecommendTabState>;

const createInitialTabState = (): RecommendTabState => ({
  list: [],
  page: 0,
  hasMore: false,
  initialLoading: false,
  loadingMore: false,
  error: null,
});

const createInitialTabStates = (): RecommendTabStateMap => ({
  music: createInitialTabState(),
  guichu: createInitialTabState(),
  pop: createInitialTabState(),
});

const REGION_MAP: Record<Exclude<RecommendTabKey, "pop">, number> = {
  music: 1003,
  guichu: 1007,
};

const normalizeRankItem = (item: MusicItem): RecommendItem => {
  const archive = item.related_archive;
  return {
    id: item.id,
    aid: Number(item.aid) || undefined,
    bvid: archive?.bvid || item.bvid,
    title: archive?.title || item.music_title,
    cover: archive?.cover || item.cover,
    author: archive?.username || item.author,
    authorMid: archive?.uid,
    playCount: archive?.vv_count,
    duration: archive?.duration,
  };
};

const normalizeRegionItem = (item: Archive, fallbackId: string | number): RecommendItem => {
  return {
    id: item.aid ?? item.bvid ?? item.trackid ?? fallbackId,
    aid: item.aid,
    bvid: item.bvid,
    title: item.title || "",
    cover: item.cover,
    author: item.author?.name,
    authorMid: item.author?.mid,
    playCount: item.stat?.view,
    duration: item.duration,
  };
};

const fetchTabPage = async (tab: RecommendTabKey, pn: number) => {
  if (tab === "pop") {
    const res = await getMusicComprehensiveWebRank({ pn, ps: PAGE_SIZE, web_location: "333.1351" });
    if (res?.code !== 0) throw new Error(res?.message || "加载失败");
    const items = res.data?.list ?? [];
    return { items: items.map(normalizeRankItem), hasMore: items.length === PAGE_SIZE };
  }

  const res = await getRegionFeedRcmd({
    display_id: pn,
    request_cnt: REGION_PAGE_SIZE,
    from_region: REGION_MAP[tab],
    device: "web",
    plat: 30,
    web_location: REGION_WEB_LOCATION,
  });
  if (res?.code !== 0) throw new Error(res?.message || "加载失败");
  const items = res.data?.archives ?? [];
  return {
    items: items.map((item, index) => normalizeRegionItem(item, `${pn}-${index}`)),
    hasMore: items.length === REGION_PAGE_SIZE,
  };
};

const MusicRecommend = () => {
  const scrollerRef = useRef<ScrollRefObject>(null);

  const [tabStates, setTabStates] = useState<RecommendTabStateMap>(createInitialTabStates);
  const tabStatesRef = useRef(tabStates);
  const [activeTab, setActiveTab] = useState<RecommendTabKey>("music");
  const scrollRestoreRef = useRef<{ tab: RecommendTabKey; top: number } | null>(null);

  const activeState = tabStates[activeTab];
  const { list, page, error, loadingMore } = activeState;
  const needsInitialPage = page === 0 && error === null;
  const initialLoading = activeState.initialLoading || needsInitialPage;
  // 加载失败时暂停虚拟列表的自动补页，切回该标签后可重试。
  const hasMore = activeState.hasMore && error === null;

  const displayMode = useSettings(state => state.displayMode);
  const listKey = `${activeTab}-${displayMode}`;

  const getScrollElement = useCallback(() => {
    return (scrollerRef.current?.osInstance()?.elements().viewport as HTMLElement | null) ?? null;
  }, []);

  // 同步记录最新状态，避免同一轮渲染中的多次触底回调重复请求。
  const setTabState = useCallback((tab: RecommendTabKey, state: RecommendTabState) => {
    const next = { ...tabStatesRef.current, [tab]: state };
    tabStatesRef.current = next;
    setTabStates(next);
  }, []);

  const requestTabPage = useCallback(
    async (tab: RecommendTabKey, pn: number) => {
      const current = tabStatesRef.current[tab];
      if (current.initialLoading || current.loadingMore || current.error !== null) return;
      if (pn !== current.page + 1 || (pn > 1 && !current.hasMore)) return;

      const pending = { ...current, initialLoading: pn === 1, loadingMore: pn > 1 };
      setTabState(tab, pending);

      try {
        const result = await fetchTabPage(tab, pn);
        if (tabStatesRef.current[tab] !== pending) return;
        setTabState(tab, {
          ...current,
          list: pn === 1 ? result.items : [...current.list, ...result.items],
          page: pn,
          hasMore: result.hasMore,
        });
      } catch (err) {
        if (tabStatesRef.current[tab] !== pending) return;
        setTabState(tab, { ...current, error: err instanceof Error && err.message ? err.message : "加载失败" });
      }
    },
    [setTabState],
  );

  const loadMore = useCallback(() => {
    if (hasMore) void requestTabPage(activeTab, page + 1);
  }, [activeTab, hasMore, page, requestTabPage]);

  useEffect(() => {
    if (needsInitialPage) void requestTabPage(activeTab, 1);
  }, [activeTab, needsInitialPage, requestTabPage]);

  useEffect(() => {
    if (initialLoading) return;
    const restore = scrollRestoreRef.current;
    if (!restore || restore.tab !== activeTab) return;
    const viewport = getScrollElement();
    if (!viewport) return;
    const top = restore.top;
    requestAnimationFrame(() => {
      viewport.scrollTop = top;
      scrollRestoreRef.current = null;
    });
  }, [activeTab, getScrollElement, initialLoading, list.length]);

  const handlePlayAll = useCallback(async () => {
    const items = list
      .map(item => {
        return {
          type: "mv" as const,
          bvid: item.bvid,
          title: item.title,
          cover: item.cover,
          ownerName: item.author,
          ownerMid: item.authorMid,
        };
      })
      .filter(item => Boolean(item.bvid));

    if (!items.length) {
      addToast({ title: "暂无可播放内容", color: "warning" });
      return;
    }

    try {
      const addedCount = await usePlayList.getState().addList(items);
      if (addedCount === 0) {
        addToast({ title: "这些内容已在播放列表中", color: "default" });
        return;
      }
      addToast({ title: `已添加 ${addedCount} 首到播放列表`, color: "success" });
    } catch {
      addToast({ title: "批量加入播放列表失败", color: "danger" });
    }
  }, [list]);

  const handleMenuAction = useCallback(async (key: string, item: RecommendItem) => {
    if (!item.bvid && key !== "favorite") {
      addToast({ title: "暂无可播放内容", color: "warning" });
      return;
    }
    switch (key) {
      case "favorite":
        if (!item.aid) {
          addToast({ title: "该项目无法收藏", color: "warning" });
          return;
        }
        useModalStore.getState().onOpenFavSelectModal({
          rid: Number(item.aid),
          type: 2,
          title: item.title,
        });
        break;
      case "play-next":
        usePlayList.getState().addToNext({
          type: "mv",
          title: item.title,
          cover: item.cover,
          bvid: item.bvid,
          sid: Number(item.id) || undefined,
          ownerName: item.author,
        });
        break;
      case "add-to-playlist":
        usePlayList.getState().addList([
          {
            type: "mv",
            title: item.title,
            cover: item.cover,
            bvid: item.bvid,
            sid: Number(item.id) || undefined,
            ownerName: item.author,
          },
        ]);
        break;
      case "download-audio":
        await tauriAdapter.addMediaDownloadTask({
          outputFileType: "audio",
          title: item.title,
          cover: item.cover,
          bvid: item.bvid,
        });
        addToast({
          title: "已添加下载任务",
          color: "success",
        });
        break;
      case "download-video":
        await tauriAdapter.addMediaDownloadTask({
          outputFileType: "video",
          title: item.title,
          cover: item.cover,
          bvid: item.bvid,
        });
        addToast({
          title: "已添加下载任务",
          color: "success",
        });
        break;
      case "bililink":
        if (item.bvid) {
          tauriAdapter.openExternal(`https://www.bilibili.com/video/${item.bvid}`);
        }
        break;
      default:
        break;
    }
  }, []);

  return (
    <ScrollContainer enableBackToTop ref={scrollerRef} className="h-full w-full px-4">
      <div className="mb-2 flex items-center justify-between">
        <Tabs
          variant="solid"
          size="lg"
          radius="md"
          classNames={{
            cursor: "rounded-medium",
          }}
          selectedKey={activeTab}
          onSelectionChange={key => {
            const nextTab = key as RecommendTabKey;
            if (nextTab === activeTab) return;
            const viewport = getScrollElement();
            if (viewport) {
              scrollRestoreRef.current = { tab: nextTab, top: viewport.scrollTop };
            }
            const next = tabStatesRef.current[nextTab];
            if (next.error !== null) setTabState(nextTab, { ...next, error: null });
            setActiveTab(nextTab);
          }}
        >
          <Tab key="music" title="音乐" />
          <Tab key="guichu" title="鬼畜" />
          <Tab key="pop" title="流行" />
        </Tabs>
        <AsyncButton
          color="primary"
          size="md"
          startContent={<RiPlayFill size={18} />}
          isDisabled={initialLoading || list.length === 0}
          onPress={handlePlayAll}
          className="dark:text-black"
        >
          全部播放
        </AsyncButton>
      </div>
      {activeTab === "pop" && <NewMusicTop />}
      <div className="relative">
        {displayMode === "card" ? (
          <MusicRecommendGridList
            key={listKey}
            items={list}
            hasMore={hasMore}
            loading={loadingMore}
            onLoadMore={loadMore}
            getScrollElement={getScrollElement}
            onMenuAction={handleMenuAction}
          />
        ) : (
          <MusicRecommendList
            key={listKey}
            items={list}
            hasMore={hasMore}
            loading={loadingMore}
            onLoadMore={loadMore}
            getScrollElement={getScrollElement}
            onMenuAction={handleMenuAction}
          />
        )}
        {initialLoading && list.length === 0 && (
          <div className="flex h-[40vh] items-center justify-center">
            <Spinner size="lg" />
          </div>
        )}
      </div>
    </ScrollContainer>
  );
};

export default MusicRecommend;
