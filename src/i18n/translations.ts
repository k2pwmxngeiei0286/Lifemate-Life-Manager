import type { EventType, Language, NoteColor } from '@/types/life'

/** โครงสร้างคำแปลกลางของแอปพลิเคชัน (บังคับให้ en และ th มีคีย์ตรงกันทั้งหมด) */
export interface TranslationDictionary {
  app: {
    title: string
    brandSubtitle: string
    freePlan: string
    allSynced: string
    languageLabel: string
    switchToThai: string
    switchToEnglish: string
  }
  nav: {
    assistant: string
    calendar: string
    notes: string
    expenses: string
    openMenu: string
    closeMenu: string
    sidebarAria: string
    navAria: string
  }
  sidebar: {
    dailyGlow: string
    dailyGlowProgressAria: string
    intentionsProgress: (done: number, total: number) => string
  }
  greetings: {
    morning: (name: string) => string
    afternoon: (name: string) => string
    evening: (name: string) => string
    homeSubtitle: string
    calendarTitle: string
    calendarSubtitle: string
    notesTitle: string
    notesSubtitle: string
    expensesTitle: string
    expensesSubtitle: string
  }
  header: {
    notifications: string
    notificationsTitle: string
    noNotifications: string
    dismissAll: string
    todayEventPrefix: string
    pendingTodosNotice: (count: number) => string
    budgetWarningNotice: string
    openView: string
  }
  assistant: {
    subtitle: string
    todayBadge: string
    savedAndSynced: string
    undoneLabel: string
    readyAction: string
    initialWelcome: string
    placeholder: string
    messageAria: string
    voiceAria: string
    sendAria: string
    listening: string
    voiceUnsupported: string
    voiceError: string
    moreOptions: string
    clearChat: string
    confirmClearChat: string
    commandHelp: string
    commandHelpMessage: string
    undoItem: string
    deleteMessage: string
    quickPrompts: readonly string[]
    aside: {
      todaysRhythm: string
      gentleDayLine1: string
      gentleDayLine2: string
      summary: (eventsCount: number, openCount: number) => string
      upNext: string
      viewCalendar: string
      noUpcomingEvents: string
      littleWins: string
      doneCount: (count: number) => string
      openMyList: string
    }
  }
  calendar: {
    modes: {
      day: string
      month: string
      year: string
    }
    weekDaysShort: readonly string[]
    viewAria: string
    newEvent: string
    editEvent: string
    today: string
    prev: string
    next: string
    moreCount: (count: number) => string
    clearDay: string
    clearDayHint: string
    addToDay: string
    deleteEvent: string
    eventCount: (count: number) => string
    modal: {
      eventName: string
      eventNamePlaceholder: string
      date: string
      time: string
      category: string
      cancel: string
      save: string
    }
    eventTypes: Record<EventType, string>
  }
  notes: {
    tabs: {
      all: string
      journal: string
      tasks: string
    }
    filterAria: string
    newNote: string
    editNote: string
    searchPlaceholder: string
    searchAria: string
    noSearchResults: (query: string) => string
    wordCount: (count: number) => string
    captureThought: string
    today: string
    myIntentions: string
    addPlaceholder: string
    newTaskAria: string
    addTaskAria: string
    doingGreat: string
    completionPercent: (percent: number) => string
    clearCompleted: string
    noTodosYet: string
    editNoteAria: (title: string) => string
    deleteNote: string
    deleteNoteAria: (title: string) => string
    markComplete: (text: string) => string
    markIncomplete: (text: string) => string
    deleteTodo: (text: string) => string
    modal: {
      title: string
      titlePlaceholder: string
      body: string
      bodyPlaceholder: string
      color: string
      colorAria: (color: string) => string
      cancel: string
      save: string
    }
    colors: Record<NoteColor, string>
  }
  expenses: {
    subtitle: string
    addTransaction: string
    editTransaction: string
    availableBalance: string
    onTrack: string
    aboveIncome: string
    balanceHelper: (status: string) => string
    income: string
    incomeEntries: (count: number) => string
    expenses: string
    incomeRatio: (percent: number) => string
    noIncomeLogged: string
    recentActivity: string
    recentSubtitle: string
    filterAria: string
    spending: string
    byCategory: string
    allTime: string
    total: string
    donutAria: (formattedTotal: string) => string
    emptyFilter: string
    deleteTransaction: (name: string) => string
    filters: {
      all: string
      income: string
      expense: string
    }
    modal: {
      typeAria: string
      expense: string
      income: string
      description: string
      descriptionPlaceholder: string
      amount: string
      date: string
      category: string
      cancel: string
      add: string
      save: string
      delete: string
    }
    categories: Record<string, string>
  }
  profile: {
    title: string
    displayName: string
    displayNamePlaceholder: string
    language: string
    dataSection: string
    exportJson: string
    resetDemo: string
    confirmResetDemo: string
    save: string
    close: string
  }
  common: {
    close: string
    undo: string
    itemRemovedNotice: (label: string) => string
    todayLabel: string
    yesterdayLabel: string
  }
  auth: {
    title: string
    registerTitle: string
    subtitle: string
    username: string
    displayName: string
    password: string
    loginButton: string
    registerButton: string
    switchToRegister: string
    switchToLogin: string
    fillDemo: string
    demoHint: string
    invalidCredentials: string
    usernameTaken: string
    passwordTooShort: string
    logout: string
  }
}

export const TRANSLATIONS: Record<Language, TranslationDictionary> = {
  en: {
    app: {
      title: 'Lifemate — Personal Life Manager',
      brandSubtitle: 'Your life, lighter',
      freePlan: 'Free plan',
      allSynced: 'All saved',
      languageLabel: 'Language',
      switchToThai: 'TH',
      switchToEnglish: 'EN',
    },
    nav: {
      assistant: 'Assistant',
      calendar: 'Calendar',
      notes: 'Notes & To-do',
      expenses: 'Expenses',
      openMenu: 'Open menu',
      closeMenu: 'Close menu',
      sidebarAria: 'Workspace sidebar',
      navAria: 'Main navigation',
    },
    sidebar: {
      dailyGlow: 'Daily glow',
      dailyGlowProgressAria: 'Daily glow progress',
      intentionsProgress: (done, total) => `You completed ${done} of ${total} intentions today.`,
    },
    greetings: {
      morning: (name) => `Good morning, ${name}`,
      afternoon: (name) => `Good afternoon, ${name}`,
      evening: (name) => `Good evening, ${name}`,
      homeSubtitle: 'Let’s make today feel a little lighter.',
      calendarTitle: 'Your calendar',
      calendarSubtitle: 'Plans, milestones, and little moments.',
      notesTitle: 'Notes & intentions',
      notesSubtitle: 'A soft space for everything on your mind.',
      expensesTitle: 'Money, made simple',
      expensesSubtitle: 'Clarity for every dollar in and out.',
    },
    header: {
      notifications: 'Notifications',
      notificationsTitle: 'Notifications',
      noNotifications: 'You’re all caught up right now.',
      dismissAll: 'Clear alerts',
      todayEventPrefix: 'Today',
      pendingTodosNotice: (count) =>
        `${count} ${count === 1 ? 'intention' : 'intentions'} still open today`,
      budgetWarningNotice: 'Expenses are higher than income right now',
      openView: 'Open',
    },
    assistant: {
      subtitle: 'Here for you',
      todayBadge: 'Today',
      savedAndSynced: 'Saved and synced',
      undoneLabel: 'Removed from your list',
      readyAction: 'Ready to organize your day',
      initialWelcome: "Good morning, Avery. You have a calm start today. What's on your mind?",
      placeholder: 'Tell Lumi anything...',
      messageAria: 'Message Lumi',
      voiceAria: 'Use voice input',
      sendAria: 'Send message',
      listening: 'Listening… speak now or tap the microphone to stop',
      voiceUnsupported: 'Voice input is not supported in this browser. Please type instead.',
      voiceError: 'Could not capture voice right now. Please try typing your message.',
      moreOptions: 'More options',
      clearChat: 'Clear chat history',
      confirmClearChat: 'Clear all chat messages and reset Lumi?',
      commandHelp: 'Command examples',
      commandHelpMessage:
        'Try typing: "Lunch with Sam tomorrow at 1", "Spent $24 on coffee", or "Add buy flowers to my list".',
      undoItem: 'Undo / Delete item',
      deleteMessage: 'Delete message',
      quickPrompts: [
        'Lunch with Sam tomorrow at 1',
        'Spent $24 on coffee',
        'Add buy flowers to my list',
      ],
      aside: {
        todaysRhythm: 'Today’s rhythm',
        gentleDayLine1: 'A gentle day',
        gentleDayLine2: 'ahead of you.',
        summary: (eventsCount, openCount) =>
          `${eventsCount} events and ${openCount} open intentions. You’ve got this.`,
        upNext: 'Up next',
        viewCalendar: 'View calendar',
        noUpcomingEvents: 'No events scheduled yet.',
        littleWins: 'Little wins',
        doneCount: (count) => `${count} done`,
        openMyList: 'Open my list',
      },
    },
    calendar: {
      modes: {
        day: 'Day',
        month: 'Month',
        year: 'Year',
      },
      weekDaysShort: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
      viewAria: 'Calendar view',
      newEvent: 'New event',
      editEvent: 'Edit event',
      today: 'Today',
      prev: 'Previous',
      next: 'Next',
      moreCount: (count) => `+${count} more`,
      clearDay: 'A clear day',
      clearDayHint: 'Make space for something lovely.',
      addToDay: 'Add to this day',
      deleteEvent: 'Delete event',
      eventCount: (count) => `${count} ${count === 1 ? 'event' : 'events'}`,
      modal: {
        eventName: 'Event name',
        eventNamePlaceholder: 'What’s happening?',
        date: 'Date',
        time: 'Time',
        category: 'Category',
        cancel: 'Cancel',
        save: 'Save event',
      },
      eventTypes: {
        personal: 'Personal',
        health: 'Health',
        work: 'Work',
        celebration: 'Celebration',
      },
    },
    notes: {
      tabs: {
        all: 'All spaces',
        journal: 'Journal',
        tasks: 'Tasks',
      },
      filterAria: 'Notes and tasks filter',
      newNote: 'New note',
      editNote: 'Edit note',
      searchPlaceholder: 'Search your thoughts...',
      searchAria: 'Search notes',
      noSearchResults: (query) => `No notes match “${query}”.`,
      wordCount: (count) => `${count} ${count === 1 ? 'word' : 'words'}`,
      captureThought: 'Capture a thought',
      today: 'Today',
      myIntentions: 'My intentions',
      addPlaceholder: 'Add an intention...',
      newTaskAria: 'New task',
      addTaskAria: 'Add task',
      doingGreat: 'You’re doing beautifully.',
      completionPercent: (percent) => `${percent}% of today’s intentions complete`,
      clearCompleted: 'Clear completed',
      noTodosYet: 'No intentions yet. Add one below.',
      editNoteAria: (title) => `Edit ${title}`,
      deleteNote: 'Delete note',
      deleteNoteAria: (title) => `Delete ${title}`,
      markComplete: (text) => `Mark "${text}" complete`,
      markIncomplete: (text) => `Mark "${text}" incomplete`,
      deleteTodo: (text) => `Delete ${text}`,
      modal: {
        title: 'Title',
        titlePlaceholder: 'Name this thought',
        body: 'Your note',
        bodyPlaceholder: 'Write freely...',
        color: 'Color',
        colorAria: (color) => `${color} note`,
        cancel: 'Cancel',
        save: 'Save note',
      },
      colors: {
        pink: 'Pink',
        yellow: 'Yellow',
        lavender: 'Lavender',
        mint: 'Mint',
      },
    },
    expenses: {
      subtitle: 'A clear view of your money, without the stress.',
      addTransaction: 'Add transaction',
      editTransaction: 'Edit transaction',
      availableBalance: 'Available balance',
      onTrack: 'comfortably on track',
      aboveIncome: 'spending above income',
      balanceHelper: (status) => `You’re ${status} right now`,
      income: 'Income',
      incomeEntries: (count) => `${count} income ${count === 1 ? 'entry' : 'entries'} logged`,
      expenses: 'Expenses',
      incomeRatio: (percent) => `${percent}% of your income`,
      noIncomeLogged: 'No income logged yet',
      recentActivity: 'Recent activity',
      recentSubtitle: 'Your latest money moments',
      filterAria: 'Filter transactions',
      spending: 'Spending',
      byCategory: 'By category',
      allTime: 'All recorded',
      total: 'Total',
      donutAria: (formattedTotal) => `Spending breakdown totaling ${formattedTotal}`,
      emptyFilter: 'No transactions match this filter yet.',
      deleteTransaction: (name) => `Delete ${name}`,
      filters: {
        all: 'All',
        income: 'Income',
        expense: 'Expense',
      },
      modal: {
        typeAria: 'Transaction type',
        expense: 'Expense',
        income: 'Income',
        description: 'Description',
        descriptionPlaceholder: 'What was it for?',
        amount: 'Amount',
        date: 'Date',
        category: 'Category',
        cancel: 'Cancel',
        add: 'Add transaction',
        save: 'Save changes',
        delete: 'Delete transaction',
      },
      categories: {
        Food: 'Food',
        Groceries: 'Groceries',
        Housing: 'Housing',
        Transport: 'Transport',
        Wellness: 'Wellness',
        Shopping: 'Shopping',
        Income: 'Income',
        Freelance: 'Freelance',
        Gift: 'Gift',
      },
    },
    profile: {
      title: 'Profile & Preferences',
      displayName: 'Your display name',
      displayNamePlaceholder: 'Enter your name',
      language: 'Display language',
      dataSection: 'Data & Backup',
      exportJson: 'Export JSON backup',
      resetDemo: 'Reset demo data',
      confirmResetDemo:
        'Restore all events, notes, tasks, transactions, and chat to demo defaults?',
      save: 'Save profile',
      close: 'Close',
    },
    common: {
      close: 'Close',
      undo: 'Undo',
      itemRemovedNotice: (label) => `Deleted “${label}”`,
      todayLabel: 'Today',
      yesterdayLabel: 'Yesterday',
    },
    auth: {
      title: 'Lifemate',
      registerTitle: 'Create Account',
      subtitle: 'Sign in to continue to Lifemate',
      username: 'Username',
      displayName: 'Display name',
      password: 'Password',
      loginButton: 'Login',
      registerButton: 'Sign up',
      switchToRegister: 'Need an account? Sign up',
      switchToLogin: 'Already have an account? Login',
      fillDemo: 'Use demo account',
      demoHint: 'Demo: username "avery" / password "lifemate"',
      invalidCredentials: 'Invalid Credentials..!!',
      usernameTaken: 'Username already exists!',
      passwordTooShort: 'Password must be at least 4 characters',
      logout: 'Sign out',
    },
  },
  th: {
    app: {
      title: 'Lifemate — ผู้ช่วยจัดการชีวิตส่วนตัว',
      brandSubtitle: 'จัดการชีวิตให้ง่ายและเบาสบาย',
      freePlan: 'แพ็กเกจฟรี',
      allSynced: 'บันทึกแล้ว',
      languageLabel: 'ภาษา',
      switchToThai: 'ไทย',
      switchToEnglish: 'EN',
    },
    nav: {
      assistant: 'ผู้ช่วย AI',
      calendar: 'ปฏิทิน',
      notes: 'โน้ตและสิ่งที่ต้องทำ',
      expenses: 'รายรับ-รายจ่าย',
      openMenu: 'เปิดเมนู',
      closeMenu: 'ปิดเมนู',
      sidebarAria: 'แถบเมนูหลักด้านข้าง',
      navAria: 'เมนูนำทางหลัก',
    },
    sidebar: {
      dailyGlow: 'ความคืบหน้าวันนี้',
      dailyGlowProgressAria: 'ความคืบหน้าของสิ่งที่ต้องทำวันนี้',
      intentionsProgress: (done, total) => `คุณทำสำเร็จแล้ว ${done} จาก ${total} รายการในวันนี้`,
    },
    greetings: {
      morning: (name) => `สวัสดีตอนเช้า, ${name}`,
      afternoon: (name) => `สวัสดีตอนบ่าย, ${name}`,
      evening: (name) => `สวัสดีตอนเย็น, ${name}`,
      homeSubtitle: 'มาจัดระเบียบวันนี้ให้เบาสบายขึ้นกันเถอะ',
      calendarTitle: 'ปฏิทินของคุณ',
      calendarSubtitle: 'วางแผน นัดหมาย และช่วงเวลาสำคัญในชีวิต',
      notesTitle: 'โน้ตและความตั้งใจ',
      notesSubtitle: 'พื้นที่สบายๆ สำหรับจดบันทึกและสิ่งที่ต้องทำ',
      expensesTitle: 'จัดการเงินแบบเข้าใจง่าย',
      expensesSubtitle: 'มองเห็นทุกรายรับและรายจ่ายอย่างชัดเจน',
    },
    header: {
      notifications: 'การแจ้งเตือน',
      notificationsTitle: 'การแจ้งเตือน',
      noNotifications: 'ยังไม่มีการแจ้งเตือนใหม่ในขณะนี้',
      dismissAll: 'ล้างแจ้งเตือน',
      todayEventPrefix: 'วันนี้',
      pendingTodosNotice: (count) => `มีสิ่งที่ต้องทำค้างอยู่ ${count} รายการในวันนี้`,
      budgetWarningNotice: 'ยอดรายจ่ายรวมสูงกว่ารายรับในขณะนี้',
      openView: 'ดูรายการ',
    },
    assistant: {
      subtitle: 'พร้อมช่วยคุณเสมอ',
      todayBadge: 'วันนี้',
      savedAndSynced: 'บันทึกและซิงก์แล้ว',
      undoneLabel: 'ลบรายการที่เพิ่มออกแล้ว',
      readyAction: 'พร้อมช่วยจัดระเบียบวันของคุณ',
      initialWelcome: 'สวัสดีครับ วันนี้เริ่มต้นอย่างสบายๆ มีอะไรให้ Lumi ช่วยจดหรือวางแผนไหมครับ?',
      placeholder: 'พิมพ์บอก Lumi ได้เลย...',
      messageAria: 'ส่งข้อความถึง Lumi',
      voiceAria: 'สั่งงานด้วยเสียง',
      sendAria: 'ส่งข้อความ',
      listening: 'กำลังฟัง… พูดได้เลย หรือแตะปุ่มไมโครโฟนอีกครั้งเพื่อหยุด',
      voiceUnsupported: 'เบราว์เซอร์นี้ยังไม่รองรับการรับเสียง กรุณาพิมพ์ข้อความแทนครับ',
      voiceError: 'ไม่สามารถรับเสียงได้ในขณะนี้ กรุณาลองพิมพ์ข้อความแทนครับ',
      moreOptions: 'ตัวเลือกเพิ่มเติม',
      clearChat: 'ล้างประวัติแชต',
      confirmClearChat: 'ต้องการล้างข้อความแชตทั้งหมดและเริ่มใหม่หรือไม่?',
      commandHelp: 'ตัวอย่างคำสั่งภาษาไทย/อังกฤษ',
      commandHelpMessage:
        'ลองพิมพ์: "นัดกินข้าวกับแซม พรุ่งนี้ 13:00", "จ่ายค่ากาแฟ 85 บาท", หรือ "เพิ่ม ซื้อดอกไม้ ในรายการ"',
      undoItem: 'ยกเลิก / ลบรายการนี้',
      deleteMessage: 'ลบข้อความ',
      quickPrompts: ['นัดกินข้าวกับแซม พรุ่งนี้ 13:00', 'จ่ายค่ากาแฟ $24', 'เพิ่ม ซื้อดอกไม้ ในรายการ'],
      aside: {
        todaysRhythm: 'จังหวะของวันนี้',
        gentleDayLine1: 'วันสบายๆ',
        gentleDayLine2: 'รอคุณอยู่ตรงหน้า',
        summary: (eventsCount, openCount) =>
          `มี ${eventsCount} กิจกรรมวันนี้ และ ${openCount} สิ่งที่ต้องทำที่รออยู่ คุณทำได้แน่นอน`,
        upNext: 'นัดหมายถัดไป',
        viewCalendar: 'ดูปฏิทิน',
        noUpcomingEvents: 'ยังไม่มีนัดหมายที่กำลังจะมาถึง',
        littleWins: 'ความสำเร็จเล็กๆ',
        doneCount: (count) => `เสร็จ ${count}`,
        openMyList: 'เปิดรายการของฉัน',
      },
    },
    calendar: {
      modes: {
        day: 'รายวัน',
        month: 'รายเดือน',
        year: 'รายปี',
      },
      weekDaysShort: ['อา.', 'จ.', 'อ.', 'พ.', 'พฤ.', 'ศ.', 'ส.'],
      viewAria: 'มุมมองปฏิทิน',
      newEvent: 'เพิ่มกิจกรรม',
      editEvent: 'แก้ไขกิจกรรม',
      today: 'วันนี้',
      prev: 'ก่อนหน้า',
      next: 'ถัดไป',
      moreCount: (count) => `+อีก ${count}`,
      clearDay: 'วันที่แสนสบาย',
      clearDayHint: 'เปิดพื้นที่ว่างให้สิ่งที่คุณอยากทำ',
      addToDay: 'เพิ่มกิจกรรมในวันนี้',
      deleteEvent: 'ลบกิจกรรม',
      eventCount: (count) => `${count} กิจกรรม`,
      modal: {
        eventName: 'ชื่อกิจกรรม',
        eventNamePlaceholder: 'กำลังจะทำอะไร?',
        date: 'วันที่',
        time: 'เวลา',
        category: 'หมวดหมู่',
        cancel: 'ยกเลิก',
        save: 'บันทึกกิจกรรม',
      },
      eventTypes: {
        personal: 'ส่วนตัว',
        health: 'สุขภาพ',
        work: 'งาน',
        celebration: 'ฉลอง/วันสำคัญ',
      },
    },
    notes: {
      tabs: {
        all: 'ทั้งหมด',
        journal: 'โน้ต',
        tasks: 'สิ่งที่ต้องทำ',
      },
      filterAria: 'ตัวกรองโน้ตและสิ่งที่ต้องทำ',
      newNote: 'เพิ่มโน้ตใหม่',
      editNote: 'แก้ไขโน้ต',
      searchPlaceholder: 'ค้นหาบันทึกความคิดของคุณ...',
      searchAria: 'ค้นหาโน้ต',
      noSearchResults: (query) => `ไม่พบโน้ตที่ตรงกับ “${query}”`,
      wordCount: (count) => `${count} คำ`,
      captureThought: 'จดบันทึกความคิด',
      today: 'วันนี้',
      myIntentions: 'ความตั้งใจของฉัน',
      addPlaceholder: 'เพิ่มสิ่งที่ตั้งใจจะทำ...',
      newTaskAria: 'เพิ่มรายการสิ่งที่ต้องทำ',
      addTaskAria: 'เพิ่มรายการ',
      doingGreat: 'คุณกำลังทำได้ดีมากเลย',
      completionPercent: (percent) => `ทำสำเร็จแล้ว ${percent}% ของวันนี้`,
      clearCompleted: 'ลบรายการที่เสร็จแล้ว',
      noTodosYet: 'ยังไม่มีรายการสิ่งที่ต้องทำ เพิ่มได้ที่ช่องด้านล่าง',
      editNoteAria: (title) => `แก้ไขโน้ต ${title}`,
      deleteNote: 'ลบโน้ต',
      deleteNoteAria: (title) => `ลบโน้ต ${title}`,
      markComplete: (text) => `ทำเครื่องหมายว่า "${text}" เสร็จแล้ว`,
      markIncomplete: (text) => `ยกเลิกสถานะเสร็จของ "${text}"`,
      deleteTodo: (text) => `ลบรายการ ${text}`,
      modal: {
        title: 'หัวข้อ',
        titlePlaceholder: 'ตั้งชื่อบันทึกนี้',
        body: 'เนื้อหาโน้ต',
        bodyPlaceholder: 'เขียนได้อย่างอิสระ...',
        color: 'สีการ์ด',
        colorAria: (color) => `การ์ดสี${color}`,
        cancel: 'ยกเลิก',
        save: 'บันทึกโน้ต',
      },
      colors: {
        pink: 'ชมพู',
        yellow: 'เหลือง',
        lavender: 'ม่วงลาเวนเดอร์',
        mint: 'เขียวมิ้นต์',
      },
    },
    expenses: {
      subtitle: 'ภาพรวมการเงินที่ชัดเจน ไม่ต้องปวดหัว',
      addTransaction: 'เพิ่มรายการ',
      editTransaction: 'แก้ไขรายการ',
      availableBalance: 'ยอดคงเหลือ',
      onTrack: 'อยู่ในเกณฑ์สมดุลดีมาก',
      aboveIncome: 'รายจ่ายสูงกว่ารายรับ',
      balanceHelper: (status) => `สถานะการเงินตอนนี้: ${status}`,
      income: 'รายรับ',
      incomeEntries: (count) => `บันทึกแล้ว ${count} รายการ`,
      expenses: 'รายจ่าย',
      incomeRatio: (percent) => `คิดเป็น ${percent}% ของรายรับ`,
      noIncomeLogged: 'ยังไม่ได้บันทึกรายรับ',
      recentActivity: 'รายการล่าสุด',
      recentSubtitle: 'ความเคลื่อนไหวทางการเงินของคุณ',
      filterAria: 'กรองประเภทรายการเงิน',
      spending: 'สัดส่วนรายจ่าย',
      byCategory: 'แยกตามหมวดหมู่',
      allTime: 'ยอดรวมทั้งหมด',
      total: 'รวมทั้งหมด',
      donutAria: (formattedTotal) => `กราฟสัดส่วนรายจ่ายรวม ${formattedTotal}`,
      emptyFilter: 'ยังไม่มีรายการในหมวดตัวกรองนี้',
      deleteTransaction: (name) => `ลบรายการ ${name}`,
      filters: {
        all: 'ทั้งหมด',
        income: 'รายรับ',
        expense: 'รายจ่าย',
      },
      modal: {
        typeAria: 'ประเภทรายการ',
        expense: 'รายจ่าย',
        income: 'รายรับ',
        description: 'รายละเอียด',
        descriptionPlaceholder: 'ใช้จ่ายหรือรับเงินจากอะไร?',
        amount: 'จำนวนเงิน',
        date: 'วันที่',
        category: 'หมวดหมู่',
        cancel: 'ยกเลิก',
        add: 'บันทึกรายการ',
        save: 'บันทึกการแก้ไข',
        delete: 'ลบรายการนี้',
      },
      categories: {
        Food: 'อาหาร',
        Groceries: 'ของใช้/ซุปเปอร์',
        Housing: 'ที่อยู่อาศัย',
        Transport: 'เดินทาง',
        Wellness: 'สุขภาพ/ดูแลตัวเอง',
        Shopping: 'ช้อปปิ้ง',
        Income: 'รายรับทั่วไป',
        Freelance: 'งานอิสระ/ฟรีแลนซ์',
        Gift: 'ของขวัญ/โบนัส',
      },
    },
    profile: {
      title: 'โปรไฟล์และการตั้งค่า',
      displayName: 'ชื่อที่แสดงในแอป',
      displayNamePlaceholder: 'กรอกชื่อของคุณ',
      language: 'ภาษาที่ใช้แสดงผล',
      dataSection: 'จัดการข้อมูลและสำรองข้อมูล',
      exportJson: 'ส่งออกข้อมูลเป็น JSON',
      resetDemo: 'รีเซ็ตข้อมูลตัวอย่าง',
      confirmResetDemo: 'ต้องการคืนค่ากิจกรรม โน้ต สิ่งที่ต้องทำ รายการเงิน และแชตกลับเป็นค่าเริ่มต้นทั้งหมดหรือไม่?',
      save: 'บันทึกโปรไฟล์',
      close: 'ปิด',
    },
    common: {
      close: 'ปิด',
      undo: 'เลิกทำ',
      itemRemovedNotice: (label) => `ลบ “${label}” แล้ว`,
      todayLabel: 'วันนี้',
      yesterdayLabel: 'เมื่อวาน',
    },
    auth: {
      title: 'Lifemate',
      registerTitle: 'สมัครสมาชิก',
      subtitle: 'เข้าสู่ระบบเพื่อใช้งาน Lifemate',
      username: 'ชื่อผู้ใช้',
      displayName: 'ชื่อที่แสดงในแอป',
      password: 'รหัสผ่าน',
      loginButton: 'เข้าสู่ระบบ',
      registerButton: 'สมัครสมาชิก',
      switchToRegister: 'ยังไม่มีบัญชี? สมัครสมาชิก',
      switchToLogin: 'มีบัญชีอยู่แล้ว? กลับไปเข้าสู่ระบบ',
      fillDemo: 'ใช้บัญชีทดลอง',
      demoHint: 'บัญชีทดลอง: ชื่อผู้ใช้ "avery" / รหัสผ่าน "lifemate"',
      invalidCredentials: 'ชื่อผู้ใช้หรือรหัสผ่านไม่ถูกต้อง..!!',
      usernameTaken: 'ชื่อผู้ใช้นี้ถูกใช้งานแล้ว!',
      passwordTooShort: 'รหัสผ่านต้องมีอย่างน้อย 4 ตัวอักษร',
      logout: 'ออกจากระบบ',
    },
  },
}

/** คืนค่า Intl locale ให้ตรงกับภาษาที่เลือก (en -> en-US, th -> th-TH) */
export function getLocale(language: Language): string {
  return language === 'th' ? 'th-TH' : 'en-US'
}

/** แปลงชื่อหมวดหมู่การเงินภายในระบบให้เป็นภาษาที่ใช้งานอยู่ */
export function translateCategory(language: Language, category: string): string {
  return TRANSLATIONS[language].expenses.categories[category] ?? category
}

/** แปลงป้ายวันที่ของโน้ต (เช่น Today / Yesterday) ให้ตรงกับภาษาที่เลือก */
export function translateNoteDate(language: Language, rawDate: string): string {
  if (rawDate === 'Today') {
    return TRANSLATIONS[language].common.todayLabel
  }
  if (rawDate === 'Yesterday') {
    return TRANSLATIONS[language].common.yesterdayLabel
  }
  return rawDate
}
